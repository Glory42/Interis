import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { FilmsService } from "../../films/films.service";
import { TvService } from "../../tv/tv.service";
import { TvActivityService } from "../../tv/services/tv-activity.service";
import {
  ActivityRecorder,
  type ActivitySubject,
} from "../../social/services/activity-recorder.service";
import { MediaInteractionService } from "../../media-interactions/services/media-interaction.service";
import { ReviewsRepository } from "../repositories/reviews.repository";
import { buildReviewCreatedActivityMetadata } from "../helpers/reviews-activity.helper";
import type { CreateReviewDto, MyTitleReviewsQueryDto, UpdateReviewDto } from "../dto/reviews.dto";
import type { MediaType } from "../../media/constants/media-type.constant";
import { ConflictError, NotFoundError } from "../../../commons/errors/app-error";
import { isUuid } from "../../../commons/helpers/uuid.helper";
import { removalOwnerId, type ContentRemoval } from "../../../commons/types/content-removal.types";
import { NotificationsService } from "../../notifications/notifications.service";
import { localizeCachedMediaObject } from "../../media/helpers/media-nested-localization.helper";

const MY_TITLE_REVIEWS_LIMIT = 50;

type Film = Awaited<ReturnType<typeof FilmsService.findOrCreate>>;
type Series = NonNullable<Awaited<ReturnType<typeof TvService.findOrCreate>>>;
type ReviewsTableRow = NonNullable<Awaited<ReturnType<typeof ReviewsRepository.createReview>>>;

// Only the genuinely per-media-type facts: how to resolve the media, how to
// address its review row, where "watched" gets marked, how the activity
// subject is shaped, and which key the HTTP response uses. The whole write
// sequence - upsert the row, mark watched, record the activity - is
// createWithAdapter below, written once.
type ReviewMediaAdapter<TMedia, TResult> = {
  findOrCreateMedia: (tmdbId: number) => Promise<TMedia>;
  reviewRef: (media: TMedia) => { mediaType: MediaType; tmdbId: number; movieId: number | null };
  markWatched: (userId: string, media: TMedia) => Promise<void>;
  activitySubject: (media: TMedia) => ActivitySubject;
  toResult: (review: ReviewsTableRow, media: TMedia) => TResult;
};

const filmReviewAdapter: ReviewMediaAdapter<Film, { review: ReviewsTableRow; movie: Film }> = {
  findOrCreateMedia: (tmdbId) => FilmsService.findOrCreate(tmdbId),
  reviewRef: (movie) => ({ mediaType: "movie", tmdbId: movie.tmdbId, movieId: movie.id }),
  markWatched: (userId, movie) => MediaInteractionService.setWatched("movie", userId, movie.id, true),
  activitySubject: (movie) => ({ kind: "movie", movie }),
  toResult: (review, movie) => ({ review, movie }),
};

const tvReviewAdapter: ReviewMediaAdapter<Series, { review: ReviewsTableRow; series: Series }> = {
  findOrCreateMedia: async (tmdbId) => {
    const series = await TvService.findOrCreate(tmdbId);
    if (!series) throw new NotFoundError("Series not found");
    return series;
  },
  reviewRef: (series) => ({ mediaType: "tv", tmdbId: series.tmdbId, movieId: null }),
  markWatched: (userId, series) => TvActivityService.markReviewed(userId, series.id),
  activitySubject: (series) => ({ kind: "series", series }),
  toResult: (review, series) => ({ review, series }),
};

export class ReviewsCoreService {
  static async create(
    userId: string,
    input: CreateReviewDto,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    if (input.mediaType === "tv") {
      const result = await ReviewsCoreService.createWithAdapter(
        userId,
        input,
        tvReviewAdapter,
      );
      return {
        ...result,
        series: await localizeCachedMediaObject(result.series, "tv", locale),
      };
    }
    const result = await ReviewsCoreService.createWithAdapter(
      userId,
      input,
      filmReviewAdapter,
    );
    return {
      ...result,
      movie: await localizeCachedMediaObject(result.movie, "movie", locale),
    };
  }

  private static async createWithAdapter<TMedia, TResult>(
    userId: string,
    input: CreateReviewDto,
    adapter: ReviewMediaAdapter<TMedia, TResult>,
  ): Promise<TResult> {
    if (input.diaryEntryId) {
      // Only the author's own log of this title (#87).
      const logTmdbId = await ReviewsRepository.findOwnLogTmdbId(
        userId,
        input.mediaType,
        input.diaryEntryId,
      );
      if (logTmdbId !== input.tmdbId) {
        throw new NotFoundError("Log not found");
      }
      // Each review is its own row (#72), but a log holds at most one.
      if (await ReviewsRepository.existsForDiaryEntry(input.diaryEntryId)) {
        throw new ConflictError("This log already has a review. Edit that one instead.");
      }
    }

    const media = await adapter.findOrCreateMedia(input.tmdbId);
    const ref = adapter.reviewRef(media);

    const review = await ReviewsRepository.createReview({
      userId,
      mediaType: ref.mediaType,
      tmdbId: ref.tmdbId,
      movieId: ref.movieId,
      diaryEntryId: input.diaryEntryId ?? null,
      content: input.content,
      containsSpoilers: input.containsSpoilers ?? false,
    });
    if (!review) {
      throw new Error("Could not create review");
    }

    await adapter.markWatched(userId, media);

    ActivityRecorder.recordMedia({
      userId,
      subject: adapter.activitySubject(media),
      type: "review",
      entityId: review.id,
      extraMetadata: buildReviewCreatedActivityMetadata({
        reviewId: review.id,
        content: input.content,
        containsSpoilers: review.containsSpoilers,
      }),
    });

    return adapter.toResult(review, media);
  }

  static async findById(reviewId: string) {
    return ReviewsRepository.findByIdWithLikeCount(reviewId);
  }

  static async findByMovie(movieId: number) {
    return ReviewsRepository.findByMovieId(movieId);
  }

  static async findMineForTitle(userId: string, query: MyTitleReviewsQueryDto) {
    const mediaSourceId = [query.tmdbId, query.seasonNumber, query.episodeNumber]
      .filter((part) => part !== undefined)
      .join(":");
    return ReviewsRepository.findByUserAndMediaSource(
      userId,
      query.mediaType,
      mediaSourceId,
      MY_TITLE_REVIEWS_LIMIT,
    );
  }

  static async findByUser(userId: string) {
    return ReviewsRepository.findByUserId(userId);
  }

  static async update(reviewId: string, userId: string, input: UpdateReviewDto) {
    const updated = await ReviewsRepository.updateByIdAndUser(reviewId, userId, input);
    ActivityRecorder.invalidateFeeds(userId);
    return updated;
  }

  // The one way a review goes, whoever removes it.
  static async remove(reviewId: string, removal: ContentRemoval) {
    if (!isUuid(reviewId)) {
      return null;
    }

    const removed = await ReviewsRepository.deleteById(reviewId, removalOwnerId(removal));
    if (removed) {
      // A log card shows its attached review without a review activity of its own.
      ActivityRecorder.invalidateFeeds(removed.userId);
      await Promise.all([
        ActivityRecorder.retract({ userId: removed.userId, type: "review", entityId: reviewId }),
        NotificationsService.notifyOfRemoval(removal, { authorId: removed.userId, id: reviewId, targetType: "review" }),
      ]);
    }
    return removed;
  }

  // Film and Series reviews share the one review table; Series rows have no movieTitle.
  static async listAllForAdmin(
    filters: { userId?: string; movieId?: number },
    limit: number,
    offset: number,
  ) {
    return ReviewsRepository.listAllForAdmin(filters, limit, offset);
  }
}
