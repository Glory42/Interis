import { randomUUID } from "node:crypto";
import {
  normalizeUsername,
  isUsernameValid,
} from "../users/policies/username.policy";
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  PasswordResetRequiredError,
  UnauthorizedError,
} from "../../commons/errors/app-error";
import { ActivityRecorder } from "../social/services/activity-recorder.service";
import { AuthUsersRepository } from "./repositories/auth-users.repository";
import { AuthCredentialsRepository } from "./repositories/auth-credentials.repository";
import { SecurityAnswersRepository } from "./repositories/security-answers.repository";
import { AuthProfileRepository } from "./repositories/auth-profile.repository";
import { PasswordService } from "./services/password.service";
import { SessionService } from "./services/session.service";
import { isPasswordValid } from "./policies/password.policy";
import { toAuthUser } from "./helpers/auth-user-mapper.helper";
import { UploadsService } from "../uploads/uploads.service";
import type { AuthUser, IssuedSession, SessionDeviceInfo } from "./types/auth.types";

export type SignupInput = { username: string; email: string; password: string };
export type LoginInput = { email: string; password: string };
export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
  // Other devices are signed out unless the caller explicitly opts out.
  revokeOtherSessions?: boolean;
};

// Case/whitespace-insensitive so "Fluffy" and "fluffy " still match.
const normalizeSecurityAnswer = (answer: string): string => answer.trim().toLowerCase();

const setPasswordForUser = async (userId: string, passwordHash: string): Promise<void> => {
  const credential = await AuthCredentialsRepository.findPasswordCredential(userId);

  if (credential) {
    await AuthCredentialsRepository.updatePasswordHash(credential.id, passwordHash);
    return;
  }

  await AuthCredentialsRepository.insert({
    id: randomUUID(),
    userId,
    type: "password",
    passwordHash,
  });
};

export class AuthService {
  static async signup(
    input: SignupInput,
    deviceInfo: SessionDeviceInfo = {},
  ): Promise<{ user: AuthUser; session: IssuedSession }> {
    const normalizedUsername = normalizeUsername(input.username);
    if (!isUsernameValid(normalizedUsername)) {
      throw new BadRequestError("Invalid username");
    }

    if (!isPasswordValid(input.password)) {
      throw new BadRequestError("Invalid password");
    }

    const [existingByUsername, existingByEmail] = await Promise.all([
      AuthUsersRepository.findByUsername(normalizedUsername),
      AuthUsersRepository.findByEmail(input.email),
    ]);

    if (existingByUsername) {
      throw new ConflictError("Username is already taken");
    }
    if (existingByEmail) {
      throw new ConflictError("Email is already registered");
    }

    const passwordHash = await PasswordService.hash(input.password);
    const userId = randomUUID();

    const createdUser = await AuthUsersRepository.insert({
      id: userId,
      name: normalizedUsername,
      email: input.email,
      username: normalizedUsername,
      displayUsername: normalizedUsername,
    });

    await AuthProfileRepository.createDefaultProfile(userId);

    await AuthCredentialsRepository.insert({
      id: randomUUID(),
      userId,
      type: "password",
      passwordHash,
    });

    const session = await SessionService.createSession(userId, deviceInfo);
    return { user: toAuthUser(createdUser), session };
  }

  static async login(
    input: LoginInput,
    deviceInfo: SessionDeviceInfo = {},
  ): Promise<{ user: AuthUser; session: IssuedSession }> {
    const invalidCredentialsError = new UnauthorizedError("Invalid email or password");

    const userRow = await AuthUsersRepository.findByEmail(input.email);
    if (!userRow) {
      throw invalidCredentialsError;
    }

    const credential = await AuthCredentialsRepository.findPasswordCredential(userRow.id);
    if (!credential || !credential.passwordHash) {
      throw invalidCredentialsError;
    }

    const [passwordCheck, mustResetPassword] = await Promise.all([
      PasswordService.verify(input.password, credential.passwordHash),
      AuthProfileRepository.requiresPasswordReset(userRow.id),
    ]);
    if (!passwordCheck.matches) {
      throw invalidCredentialsError;
    }
    // Only after the password matches, so the flag never leaks to a guesser.
    if (mustResetPassword) {
      throw new PasswordResetRequiredError();
    }

    if (passwordCheck.upgradedHash) {
      await AuthCredentialsRepository.updatePasswordHash(credential.id, passwordCheck.upgradedHash);
    }

    const session = await SessionService.createSession(userRow.id, deviceInfo);
    return { user: toAuthUser(userRow), session };
  }

  static async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) {
      return;
    }

    await SessionService.revokeSessionByRefreshToken(refreshToken);
  }

  // Native transport refresh: rotate the refresh token and return the user so
  // the app can restore its session on cold start. Suspension is checked here
  // just like requireAuth checks it on cookie-authenticated requests.
  static async refreshNativeSession(
    refreshToken: string,
  ): Promise<{ user: AuthUser; session: IssuedSession }> {
    const rotated = await SessionService.rotateRefreshToken(refreshToken);
    if (!rotated) {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }

    const context = await SessionService.findActiveSessionContext(
      rotated.sessionId,
      rotated.userId,
    );
    if (!context) {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }
    if (context.profileFlags?.isSuspended) {
      throw new ForbiddenError("Account suspended");
    }

    return { user: toAuthUser(context.user), session: rotated };
  }

  // Password reset relies on the question, so replacing one takes the
  // current password. The first one, set right after sign-up, doesn't (#136).
  static async setSecurityQuestion(
    userId: string,
    input: { question: string; answer: string; currentPassword?: string },
  ): Promise<void> {
    const existing = await SecurityAnswersRepository.findByUserId(userId);
    if (existing) {
      await AuthService.assertCurrentPassword(userId, input.currentPassword);
    }

    const answerHash = await PasswordService.hash(normalizeSecurityAnswer(input.answer));
    await SecurityAnswersRepository.upsert(userId, input.question, answerHash);
  }

  // Guards account changes a stolen session must not be able to make (#136),
  // including admin actions taken on other accounts.
  static async assertCurrentPassword(
    userId: string,
    currentPassword: string | undefined,
  ) {
    const credential = await AuthCredentialsRepository.findPasswordCredential(userId);
    if (!credential || !credential.passwordHash) {
      throw new UnauthorizedError("No password set for this account");
    }

    const check = currentPassword
      ? await PasswordService.verify(currentPassword, credential.passwordHash)
      : { matches: false };
    if (!check.matches) {
      throw new UnauthorizedError("Current password is incorrect");
    }
    return credential;
  }

  // Public lookup for the forgot-password flow — necessarily reveals whether
  // an account with this email exists and, if so, its question text (the
  // user needs to see the question to answer it). The answer itself stays
  // hashed and is never returned.
  static async getSecurityQuestionByEmail(email: string): Promise<{ question: string }> {
    const row = await SecurityAnswersRepository.findByEmail(email);
    if (!row) {
      throw new BadRequestError("No account with a security question for that email");
    }

    return { question: row.question };
  }

  static async resetPasswordWithSecurityAnswer(
    email: string,
    answer: string,
    newPassword: string,
  ): Promise<void> {
    if (!isPasswordValid(newPassword)) {
      throw new BadRequestError("Invalid password");
    }

    const row = await SecurityAnswersRepository.findByEmail(email);
    if (!row) {
      throw new BadRequestError("No account with a security question for that email");
    }

    const answerCheck = await PasswordService.verify(normalizeSecurityAnswer(answer), row.answerHash);
    if (!answerCheck.matches) {
      throw new UnauthorizedError("Incorrect answer");
    }

    if (answerCheck.upgradedHash) {
      await SecurityAnswersRepository.upsert(row.userId, row.question, answerCheck.upgradedHash);
    }

    const passwordHash = await PasswordService.hash(newPassword);
    await setPasswordForUser(row.userId, passwordHash);
    await Promise.all([
      SessionService.revokeAllSessionsForUser(row.userId),
      AuthProfileRepository.setMustChangePassword(row.userId, false),
    ]);
  }

  // Admin force reset: signs the user out everywhere and blocks sign-in until
  // they set a new password through their recovery question.
  static async forcePasswordReset(userId: string): Promise<{ hasRecoveryQuestion: boolean }> {
    const recovery = await SecurityAnswersRepository.findByUserId(userId);
    if (!recovery) {
      return { hasRecoveryQuestion: false };
    }

    await AuthProfileRepository.setMustChangePassword(userId, true);
    await SessionService.revokeAllSessionsForUser(userId);
    return { hasRecoveryQuestion: true };
  }

  // No answer/current-password verification — admin authority (requireAdmin)
  // substitutes for it. Used to recover pre-migration accounts that have
  // neither a password nor a security question set.
  static async adminResetPassword(username: string, newPassword: string): Promise<void> {
    if (!isPasswordValid(newPassword)) {
      throw new BadRequestError("Invalid password");
    }

    const userRow = await AuthUsersRepository.findByUsername(username);
    if (!userRow) {
      throw new BadRequestError("User not found");
    }

    const passwordHash = await PasswordService.hash(newPassword);
    await setPasswordForUser(userRow.id, passwordHash);
    await SessionService.revokeAllSessionsForUser(userRow.id);
  }

  // No confirmation/ownership check — admin authority (requireAdmin)
  // substitutes for it. Cascades to the user's diary entries, reviews,
  // posts, lists, follows, etc. via the `user.id` FK on each table.
  static async adminDeleteUser(username: string): Promise<void> {
    const userRow = await AuthUsersRepository.findByUsername(username);
    if (!userRow) {
      throw new BadRequestError("User not found");
    }

    await SessionService.revokeAllSessionsForUser(userRow.id);
    await AuthUsersRepository.deleteById(userRow.id);
  }

  static async changePassword(
    userId: string,
    currentSessionId: string,
    input: ChangePasswordInput,
  ): Promise<void> {
    const credential = await AuthService.assertCurrentPassword(userId, input.currentPassword);

    if (!isPasswordValid(input.newPassword)) {
      throw new BadRequestError("Invalid password");
    }

    const newPasswordHash = await PasswordService.hash(input.newPassword);
    await AuthCredentialsRepository.updatePasswordHash(credential.id, newPasswordHash);

    if (input.revokeOtherSessions !== false) {
      await SessionService.revokeAllSessionsForUser(userId, currentSessionId);
    }
  }

  static async updateIdentity(userId: string, username: string): Promise<AuthUser> {
    const normalizedUsername = normalizeUsername(username);
    if (!isUsernameValid(normalizedUsername)) {
      throw new BadRequestError("Invalid username");
    }

    const existing = await AuthUsersRepository.findByUsername(normalizedUsername);
    if (existing && existing.id !== userId) {
      throw new ConflictError("Username is already taken");
    }

    const updated = await AuthUsersRepository.updateIdentity(userId, {
      username: normalizedUsername,
      displayUsername: normalizedUsername,
      name: normalizedUsername,
    });

    if (!updated) {
      throw new BadRequestError("User not found");
    }

    return toAuthUser(updated);
  }

  static async deleteAccount(userId: string, currentPassword: string): Promise<void> {
    await AuthService.assertCurrentPassword(userId, currentPassword);
    // Other users' "followed" rows about this account don't cascade.
    await ActivityRecorder.retractAllAbout("followed_user", userId);
    await SessionService.revokeAllSessionsForUser(userId);
    await AuthUsersRepository.deleteById(userId);
    await UploadsService.deleteAllForUser(userId);
  }

  static async changeEmail(
    userId: string,
    newEmail: string,
    currentPassword: string,
  ): Promise<AuthUser> {
    await AuthService.assertCurrentPassword(userId, currentPassword);

    const existing = await AuthUsersRepository.findByEmail(newEmail);
    if (existing && existing.id !== userId) {
      throw new ConflictError("Email is already registered");
    }

    const updated = await AuthUsersRepository.updateEmail(userId, newEmail);
    if (!updated) {
      throw new BadRequestError("User not found");
    }

    return toAuthUser(updated);
  }
}
