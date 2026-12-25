import type { Request, Response } from "express";
import { PublicService } from "./public.service";
import { sendBadRequest, sendNotFound } from "../../commons/http/validation-response.helper";
import {
  normalizePublicActivityLimit,
  normalizePublicCollectionLimit,
} from "./helpers/public-query-normalizer.helper";
import type {
  PublicActivityQueryDto,
  PublicCollectionQueryDto,
  PublicCurrentlyWatchingQueryDto,
  PublicDiaryQueryDto,
  PublicRecentQueryDto,
} from "./dto/public.dto";

export class PublicController {
  private static sendUserNotFound(res: Response): void {
    res.setHeader("Cache-Control", "public, max-age=60");
    sendNotFound(res, "User not found");
  }

  private static sendPublicResponse(res: Response, payload: unknown): void {
    // Matches the server-side response cache TTL (public-response-cache.helper.ts).
    res.setHeader("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
    res.setHeader("Vary", "Accept-Encoding");
    res.status(200).json(payload);
  }

  // GET /api/public/:username/profile
  static async getProfile(
    req: Request<{ username: string }>,
    res: Response,
  ): Promise<void> {
    const data = await PublicService.getProfile(req.params.username);

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/recent?limit=10
  static async getRecent(
    req: Request<{ username: string }, unknown, unknown, PublicRecentQueryDto>,
    res: Response,
  ): Promise<void> {
    const data = await PublicService.readTab(
      req.params.username,
      "recent",
      { limit: req.query.limit },
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/activity?limit=30
  static async getActivity(
    req: Request<{ username: string }, unknown, unknown, PublicActivityQueryDto>,
    res: Response,
  ): Promise<void> {
    const limit = normalizePublicActivityLimit(req.query.limit);
    const data = await PublicService.getActivity(
      req.params.username,
      limit,
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/reviews?limit=50
  static async getReviews(
    req: Request<{ username: string }, unknown, unknown, PublicCollectionQueryDto>,
    res: Response,
  ): Promise<void> {
    const data = await PublicService.readTab(
      req.params.username,
      "reviews",
      { limit: req.query.limit },
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/lists?limit=20
  static async getLists(
    req: Request<{ username: string }, unknown, unknown, PublicCollectionQueryDto>,
    res: Response,
  ): Promise<void> {
    const limit = normalizePublicCollectionLimit(req.query.limit);
    const data = await PublicService.getLists(
      req.params.username,
      limit,
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/movies/watched?limit=50
  static async getWatchedMovies(
    req: Request<{ username: string }, unknown, unknown, PublicCollectionQueryDto>,
    res: Response,
  ): Promise<void> {
    const limit = normalizePublicCollectionLimit(req.query.limit);
    const data = await PublicService.getWatchedMovies(
      req.params.username,
      limit,
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/serials/watched?limit=50
  static async getSerialsWatched(
    req: Request<{ username: string }, unknown, unknown, PublicCollectionQueryDto>,
    res: Response,
  ): Promise<void> {
    const limit = normalizePublicCollectionLimit(req.query.limit);
    const data = await PublicService.getSerialsWatched(
      req.params.username,
      limit,
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/likes?limit=50
  static async getLikes(
    req: Request<{ username: string }, unknown, unknown, PublicCollectionQueryDto>,
    res: Response,
  ): Promise<void> {
    const data = await PublicService.getShelfItems(
      req.params.username,
      "likes",
      req.query.limit,
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/watchlist?limit=50
  static async getWatchlist(
    req: Request<{ username: string }, unknown, unknown, PublicCollectionQueryDto>,
    res: Response,
  ): Promise<void> {
    const data = await PublicService.getShelfItems(
      req.params.username,
      "watchlist",
      req.query.limit,
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/diary?limit=50&offset=0
  static async getDiary(
    req: Request<{ username: string }, unknown, unknown, PublicDiaryQueryDto>,
    res: Response,
  ): Promise<void> {
    const data = await PublicService.readTab(
      req.params.username,
      "diary",
      { limit: req.query.limit, offset: req.query.offset },
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/top4
  static async getTop4(
    req: Request<{ username: string }>,
    res: Response,
  ): Promise<void> {
    const data = await PublicService.readTab(
      req.params.username,
      "top4",
      {},
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/serials/currently-watching?limit=10
  static async getSerialsCurrentlyWatching(
    req: Request<{ username: string }, unknown, unknown, PublicCurrentlyWatchingQueryDto>,
    res: Response,
  ): Promise<void> {
    const data = await PublicService.readTab(
      req.params.username,
      "currently-watching",
      { limit: req.query.limit },
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }

  // GET /api/public/:username/serials/:tmdbId
  static async getSerialProgress(
    req: Request<{ username: string; tmdbId: string }>,
    res: Response,
  ): Promise<void> {
    const tmdbId = Number.parseInt(req.params.tmdbId, 10);
    if (Number.isNaN(tmdbId)) {
      sendBadRequest(res, "Invalid tmdbId");
      return;
    }

    const data = await PublicService.getSerialProgress(
      req.params.username,
      tmdbId,
      req.locale,
    );

    if (!data) {
      PublicController.sendUserNotFound(res);
      return;
    }

    PublicController.sendPublicResponse(res, data);
  }
}
