import type { Request, Response } from "express";
import { sendNotFound, sendValidationError } from "../../commons/http/validation-response.helper";
import { DiaryService } from "./diary.service";
import { CreateDiarySchema, DeleteDiaryQuerySchema, UpdateDiarySchema } from "./dto/diary.dto";
import { isUuid } from "../../commons/validation/params.helper";
import { parseDiaryPagination } from "./helpers/diary-pagination.helper";

export class DiaryController {
  static async getMyDiary(req: Request, res: Response): Promise<void> {
    const { limit, offset } = parseDiaryPagination(req.query);
    const entries = await DiaryService.findAllByUser(
      req.user.id,
      limit,
      offset,
      req.locale,
    );
    res.status(200).json(entries);
  }

  // The viewer's own log with its private note and tags.
  static async getMine(req: Request<{ id: string }>, res: Response): Promise<void> {
    const entry = isUuid(req.params.id) ? await DiaryService.findMine(req.params.id, req.user.id) : null;
    if (!entry) {
      sendNotFound(res, "Diary entry not found");
      return;
    }
    res.status(200).json(entry);
  }

  static async create(req: Request, res: Response): Promise<void> {
    const parsed = CreateDiarySchema.safeParse(req.body);
    if (!parsed.success) {
      sendValidationError(res, parsed.error);
      return;
    }

    const result = await DiaryService.create(req.user.id, parsed.data, req.locale);
    res.status(201).json(result);
  }

  static async update(
    req: Request<{ id: string }>,
    res: Response,
  ): Promise<void> {
    const parsed = UpdateDiarySchema.safeParse(req.body);
    if (!parsed.success) {
      sendValidationError(res, parsed.error);
      return;
    }

    const updated = await DiaryService.update(
      req.params.id,
      req.user.id,
      parsed.data,
    );
    if (!updated) {
      sendNotFound(res, "Diary entry not found");
      return;
    }

    res.status(200).json(updated);
  }

  static async remove(
    req: Request<{ id: string }>,
    res: Response,
  ): Promise<void> {
    const parsed = DeleteDiaryQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      sendValidationError(res, parsed.error);
      return;
    }

    const deleted = await DiaryService.delete(req.params.id, req.user.id, parsed.data);
    if (!deleted) {
      sendNotFound(res, "Diary entry not found");
      return;
    }

    res.status(200).json({ success: true, unwatched: deleted.unwatched });
  }
}
