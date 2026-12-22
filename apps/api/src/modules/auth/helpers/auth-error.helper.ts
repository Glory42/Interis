import type { Response } from "express";
import {
  sendAppError,
  sendBadRequest,
  sendConflict,
  sendForbidden,
  sendUnauthorized,
} from "../../../commons/http/validation-response.helper";
import { AppError } from "../../../commons/errors/app-error";

export const handleAuthError = (res: Response, error: unknown): void => {
  if (error instanceof AppError) {
    if (error.code === "UNAUTHORIZED") {
      sendUnauthorized(res, error.message);
      return;
    }
    if (error.code === "FORBIDDEN") {
      sendForbidden(res, error.message);
      return;
    }
    if (error.code === "CONFLICT") {
      sendConflict(res, error.message);
      return;
    }
    if (error.code === "PASSWORD_RESET_REQUIRED" || error.code === "NOT_FOUND") {
      sendAppError(res, error);
      return;
    }
    sendBadRequest(res, error.message);
    return;
  }

  throw error;
};
