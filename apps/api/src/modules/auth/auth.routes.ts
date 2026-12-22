import { Router } from "express";
import { asyncHandler } from "../../commons/utils/asyncHandler";
import { requireAuth } from "../../commons/middlewares/requireAuth";
import { AuthController } from "./auth.controller";
import { AuthTokenController } from "./auth-token.controller";

const router = Router();

// Native token transport (JSON token pairs, Authorization: Bearer on requests).
router.post("/token/sign-up/email", asyncHandler(AuthTokenController.signUp));
router.post("/token/sign-in/email", asyncHandler(AuthTokenController.signIn));
router.post("/token/refresh", asyncHandler(AuthTokenController.refresh));
router.post("/token/sign-out", asyncHandler(AuthTokenController.signOut));

// Web cookie transport.
router.post("/sign-up/email", asyncHandler(AuthController.signUp));
router.post("/sign-in/email", asyncHandler(AuthController.signIn));
router.post("/sign-out", asyncHandler(AuthController.signOut));
router.post("/forgot-password", asyncHandler(AuthController.forgotPassword));
router.post("/reset-password", asyncHandler(AuthController.resetPassword));

router.post("/update-user", requireAuth, asyncHandler(AuthController.updateUser));
router.delete("/account", requireAuth, asyncHandler(AuthController.deleteAccount));
router.post("/change-password", requireAuth, asyncHandler(AuthController.changePassword));
router.post("/change-email", requireAuth, asyncHandler(AuthController.changeEmail));
router.post(
  "/security-question",
  requireAuth,
  asyncHandler(AuthController.setSecurityQuestion),
);
router.get("/sessions", requireAuth, asyncHandler(AuthController.listSessions));
router.post(
  "/sessions/revoke-others",
  requireAuth,
  asyncHandler(AuthController.revokeOtherSessions),
);
router.delete("/sessions/:sessionId", requireAuth, asyncHandler(AuthController.revokeSession));

export default router;
