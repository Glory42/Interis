import type { Request, Response } from "express";
import { sendValidationError } from "../../commons/http/validation-response.helper";
import { AuthService } from "./auth.service";
import { RefreshTokenSchema, SignInSchema, SignUpSchema } from "./dto/auth.dto";
import { getDeviceInfoFromRequest } from "./helpers/auth-cookies.helper";
import { handleAuthError } from "./helpers/auth-error.helper";
import { toNativeTokenResponse } from "./helpers/native-token.helper";

// Native clients (Expo/React Native) authenticate with tokens in JSON
// responses and send Authorization: Bearer <accessToken>. Cookie endpoints in
// AuthController remain the web transport and never return token bodies.
export class AuthTokenController {
  // POST /api/auth/token/sign-up/email
  static async signUp(req: Request, res: Response): Promise<void> {
    const parsed = SignUpSchema.safeParse(req.body);
    if (!parsed.success) {
      sendValidationError(res, parsed.error);
      return;
    }

    try {
      const { user, session } = await AuthService.signup(
        parsed.data,
        getDeviceInfoFromRequest(req),
      );
      res.status(201).json({ user, ...toNativeTokenResponse(session) });
    } catch (error) {
      handleAuthError(res, error);
    }
  }

  // POST /api/auth/token/sign-in/email
  static async signIn(req: Request, res: Response): Promise<void> {
    const parsed = SignInSchema.safeParse(req.body);
    if (!parsed.success) {
      sendValidationError(res, parsed.error);
      return;
    }

    try {
      const { user, session } = await AuthService.login(
        parsed.data,
        getDeviceInfoFromRequest(req),
      );
      res.status(200).json({ user, ...toNativeTokenResponse(session) });
    } catch (error) {
      handleAuthError(res, error);
    }
  }

  // POST /api/auth/token/refresh
  static async refresh(req: Request, res: Response): Promise<void> {
    const parsed = RefreshTokenSchema.safeParse(req.body);
    if (!parsed.success) {
      sendValidationError(res, parsed.error);
      return;
    }

    try {
      const { user, session } = await AuthService.refreshNativeSession(
        parsed.data.refreshToken,
      );
      res.status(200).json({ user, ...toNativeTokenResponse(session) });
    } catch (error) {
      handleAuthError(res, error);
    }
  }

  // POST /api/auth/token/sign-out
  static async signOut(req: Request, res: Response): Promise<void> {
    const parsed = RefreshTokenSchema.safeParse(req.body);
    if (!parsed.success) {
      sendValidationError(res, parsed.error);
      return;
    }

    try {
      await AuthService.logout(parsed.data.refreshToken);
      res.status(200).json({ success: true });
    } catch (error) {
      handleAuthError(res, error);
    }
  }
}
