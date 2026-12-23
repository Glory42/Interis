import type { FeedActivityKind as CoreFeedActivityKind } from "@interis/core";
import type {
  FeedActor as ContractFeedActor,
  FeedEngagement as ContractFeedEngagement,
  FeedListPreview as ContractFeedListPreview,
  FeedMovie as ContractFeedMovie,
  FeedPost as ContractFeedPost,
  FeedReview as ContractFeedReview,
} from "@interis/contracts";
import { activities } from "../social.entity";
import type { MediaType } from "../../media/constants/media-type.constant";

export type ActivityType = typeof activities.$inferSelect["type"];

export type SocialActivity = typeof activities.$inferSelect;

export type ActivityRow = {
  activity: SocialActivity;
  actorId: string;
  actorUsername: string;
  actorDisplayUsername: string | null;
  actorAvatarUrl: string | null;
};

export type FeedRawMetadata = Record<string, unknown>;

export type FeedActivityKind = CoreFeedActivityKind;

export type FeedMediaType = MediaType;

export type FeedFilm = ContractFeedMovie;

export type FeedPostMediaType = MediaType;

export type FeedPost = NonNullable<ContractFeedPost>;

export type FeedReview = NonNullable<ContractFeedReview>;

export type FeedMetadata = {
  action: string | null;
  excerpt: string | null;
  targetUsername: string | null;
  rating: number | null;
  rewatch: boolean | null;
  hasReview: boolean | null;
  mediaType: FeedMediaType | null;
  containsSpoilers: boolean | null;
  reviewId: string | null;
  commentId: string | null;
  movieId: number | null;
  postId: string | null;
  postMediaId: number | null;
  postMediaType: FeedPostMediaType | null;
  seasonNumber: number | null;
  episodeNumber: number | null;
  listId: string | null;
  listTitle: string | null;
  // The live log behind a diary_entry activity; its watch day can predate the log.
  logId: string | null;
  watchedDate: string | null;
};

export type FeedEngagement = ContractFeedEngagement;

export type FeedItem = {
  id: string;
  type: ActivityType;
  kind: FeedActivityKind;
  createdAt: Date;
  actor: ContractFeedActor;
  movie: FeedFilm | null;
  post: FeedPost | null;
  review: FeedReview | null;
  list: FeedListPreview | null;
  metadata: FeedMetadata;
  engagement: FeedEngagement;
};

export type ReviewFeedContext = {
  id: string;
  diaryEntryId: string | null;
  reviewAuthorUsername: string | null;
  content: string;
  containsSpoilers: boolean;
  rating: number | null;
  movie: FeedFilm;
  likeCount: number;
  commentCount: number;
  viewerHasLiked: boolean | null;
};

export type ReviewContext = {
  byReviewId: Map<string, ReviewFeedContext>;
  byDiaryEntryId: Map<string, ReviewFeedContext>;
};

export type PostEngagement = {
  likeCount: number;
  commentCount: number;
  viewerHasLiked: boolean | null;
};

export type FeedPostRow = {
  id: string;
  content: string;
  mediaId: number | null;
  mediaType: FeedPostMediaType | null;
};

export type FeedFilmRow = {
  id: number;
  tmdbId: number;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
};

export type FeedDiaryEntryRow = {
  id: string;
  rating: number | null;
  rewatch: boolean;
  watchedDate: string;
};

export type FeedListCoverRow = {
  itemType: string;
  posterPath: string | null;
};

export type FeedListPreview = ContractFeedListPreview;

export type FeedListRow = FeedListPreview;

export type FeedUserRow = {
  id: string;
  username: string;
};

// One person's actions on one title (or season/episode) on one day in the viewer's time zone.
export type FeedTitleGroup = {
  kind: "title";
  id: string;
  createdAt: Date;
  actor: FeedItem["actor"];
  movie: FeedFilm;
  seasonNumber: number | null;
  episodeNumber: number | null;
  watched: boolean;
  rewatch: boolean;
  rating: number | null;
  liked: boolean;
  watchlisted: boolean;
  review: FeedReview | null;
  // The newest log in the group, so its owner can edit it from the feed.
  log: FeedDiaryEntryRow | null;
  engagement: FeedEngagement;
  itemIds: string[];
};

export type GroupedFeedEntry = FeedTitleGroup | { kind: "activity"; item: FeedItem };

type FeedRowBase = {
  key: string;
  // The viewer's local day ("2026-11-02") the row falls on.
  day: string;
};

// One row the viewer sees: a title card, a plain activity, or a folded run of
// one person's likes or watchlist adds, follows, or one show's seasons and episodes.
export type FeedRow = FeedRowBase &
  (
    | { kind: "title"; group: FeedTitleGroup }
    | { kind: "activity"; item: FeedItem }
    | { kind: "titles"; action: "liked" | "watchlisted"; actor: FeedItem["actor"]; titles: FeedFilm[] }
    | { kind: "follows"; actor: FeedItem["actor"]; usernames: string[] }
    | { kind: "episodes"; actor: FeedItem["actor"]; movie: FeedFilm; groups: FeedTitleGroup[] }
    | {
        kind: "lists";
        createdAt: Date;
        actor: FeedItem["actor"];
        lists: FeedListPreview[];
      }
  );
