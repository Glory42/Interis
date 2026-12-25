import { normalizeLocale } from "@interis/contracts";
import type { NextFunction, Request, Response } from "express";

// Resolves the one supported content locale from `?locale=`. Unsupported or
// missing values resolve to English; Accept-Language is deliberately ignored.
export const requestLocale = (req: Request, _res: Response, next: NextFunction): void => {
  req.locale = normalizeLocale(req.query.locale);
  next();
};
