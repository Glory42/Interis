import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import * as contracts from "../src/index.ts";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const OPENAPI_PATH = resolve(ROOT, "openapi.json");
const CHECK = process.argv.includes("--check");

type ComponentSpec = { name: string; schema: z.ZodType; io?: "input" | "output" };

const components: ComponentSpec[] = [
  { name: "ErrorEnvelope", schema: contracts.errorEnvelopeSchema },
  { name: "SuccessResponse", schema: contracts.successResponseSchema },
  { name: "AuthUser", schema: contracts.authUserSchema },
  { name: "SignUpEmailInput", schema: contracts.signUpEmailInputSchema, io: "input" },
  { name: "SignInEmailInput", schema: contracts.signInEmailInputSchema, io: "input" },
  { name: "RefreshTokenInput", schema: contracts.refreshTokenInputSchema, io: "input" },
  { name: "NativeTokenResponse", schema: contracts.nativeTokenResponseSchema },
  { name: "AccountSessionsResponse", schema: contracts.accountSessionsResponseSchema },
  { name: "MeProfile", schema: contracts.meProfileSchema },
  { name: "UpdateLocaleInput", schema: contracts.updateLocaleInputSchema, io: "input" },
  { name: "LocaleUpdateResponse", schema: contracts.localeUpdateResponseSchema },
  { name: "PublicProfile", schema: contracts.publicProfileSchema },
  { name: "UpdateProfileInput", schema: contracts.updateProfileInputSchema, io: "input" },
  { name: "ProfileUpdateResponse", schema: contracts.profileUpdateResponseSchema },
  { name: "FilmArchiveResponse", schema: contracts.filmArchiveResponseSchema },
  { name: "SeriesArchiveResponse", schema: contracts.seriesArchiveResponseSchema },
  { name: "FilmDetailResponse", schema: contracts.filmDetailResponseSchema },
  { name: "SeriesDetailResponse", schema: contracts.seriesDetailResponseSchema },
  { name: "FilmDetailQuery", schema: contracts.filmDetailQuerySchema, io: "input" },
  { name: "ArchiveQuery", schema: contracts.archiveQuerySchema, io: "input" },
  { name: "DiaryEntry", schema: contracts.diaryEntrySchema },
  { name: "CreateDiaryEntryInput", schema: contracts.createDiaryEntryInputSchema, io: "input" },
  { name: "CreateDiaryEntryResponse", schema: contracts.createDiaryEntryResponseSchema },
  { name: "ReviewDetail", schema: contracts.reviewDetailSchema },
  { name: "ReviewRecordResponse", schema: contracts.reviewRecordResponseSchema },
  { name: "ReviewComment", schema: contracts.reviewCommentSchema },
  { name: "ListSummary", schema: contracts.listSummarySchema },
  { name: "ListDetail", schema: contracts.listDetailSchema },
  { name: "ListBase", schema: contracts.listBaseSchema },
  { name: "CreateListInput", schema: contracts.createListInputSchema, io: "input" },
  { name: "UpdateListInput", schema: contracts.updateListInputSchema, io: "input" },
  { name: "FeedPage", schema: contracts.groupedFeedPageSchema },
  { name: "FeedRow", schema: contracts.feedRowSchema },
  { name: "InterisWrap", schema: contracts.interisWrapSchema },
  { name: "FollowState", schema: contracts.followStateSchema },
  { name: "FollowSuggestion", schema: contracts.followSuggestionSchema },
  { name: "UpdateInteractionInput", schema: contracts.updateInteractionInputSchema, io: "input" },
  { name: "MediaInteractionState", schema: contracts.mediaInteractionStateSchema },
  { name: "SeriesInteractionState", schema: contracts.seriesInteractionStateSchema },
  { name: "NotificationItem", schema: contracts.notificationItemSchema },
  { name: "NotificationPage", schema: contracts.notificationPageSchema },
  { name: "UnreadCount", schema: contracts.unreadCountSchema },
  { name: "UploadRequestInput", schema: contracts.requestUploadInputSchema, io: "input" },
  { name: "UploadConfirmInput", schema: contracts.confirmUploadInputSchema, io: "input" },
  { name: "UploadRequestResponse", schema: contracts.uploadRequestResponseSchema },
  { name: "UploadConfirmResponse", schema: contracts.uploadConfirmResponseSchema },
  { name: "UnifiedSearchResult", schema: contracts.unifiedSearchResultSchema },
];

const jsonSchema = (spec: ComponentSpec): Record<string, unknown> => {
  const schema = z.toJSONSchema(spec.schema, {
    io: spec.io ?? "output",
    unrepresentable: "any",
  });
  delete schema.$schema;
  return schema;
};

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const jsonBody = (name: string) => ({
  required: true,
  content: { "application/json": { schema: ref(name) } },
});
const jsonResponse = (description: string, name: string) => ({
  description,
  content: { "application/json": { schema: ref(name) } },
});
const errorResponse = (description: string) =>
  jsonResponse(description, "ErrorEnvelope");

const pathParam = (name: string) => ({
  name,
  in: "path",
  required: true,
  schema: { type: "string" },
});

const paths = {
  "/api/auth/token/sign-up/email": {
    post: {
      summary: "Create an account and return native Bearer tokens",
      requestBody: jsonBody("SignUpEmailInput"),
      responses: { "201": jsonResponse("Account created", "NativeTokenResponse"), "400": errorResponse("Validation error") },
    },
  },
  "/api/auth/token/sign-in/email": {
    post: {
      summary: "Sign in and return native Bearer tokens",
      requestBody: jsonBody("SignInEmailInput"),
      responses: { "200": jsonResponse("Signed in", "NativeTokenResponse"), "401": errorResponse("Invalid credentials") },
    },
  },
  "/api/auth/token/refresh": {
    post: {
      summary: "Rotate a native refresh token",
      requestBody: jsonBody("RefreshTokenInput"),
      responses: { "200": jsonResponse("Rotated tokens", "NativeTokenResponse"), "401": errorResponse("Invalid or replayed token") },
    },
  },
  "/api/auth/token/sign-out": {
    post: {
      summary: "Revoke a native refresh-token session",
      requestBody: jsonBody("RefreshTokenInput"),
      responses: { "200": jsonResponse("Signed out", "SuccessResponse") },
    },
  },
  "/api/auth/sessions": {
    get: {
      summary: "List active sessions for the current user",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      responses: { "200": jsonResponse("Active sessions", "AccountSessionsResponse") },
    },
  },
  "/api/users/me": {
    get: {
      summary: "Get the signed-in user's account profile",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      responses: { "200": jsonResponse("Account profile", "MeProfile") },
    },
    put: {
      summary: "Update the signed-in user's profile",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      requestBody: jsonBody("UpdateProfileInput"),
      responses: { "200": jsonResponse("Updated profile", "ProfileUpdateResponse") },
    },
  },
  "/api/users/me/locale": {
    put: {
      summary: "Set the signed-in user's locale",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      requestBody: jsonBody("UpdateLocaleInput"),
      responses: {
        "200": jsonResponse("Updated locale", "LocaleUpdateResponse"),
        "400": errorResponse("Validation error"),
      },
    },
  },
  "/api/users/{username}": {
    get: {
      summary: "Get a public profile",
      parameters: [pathParam("username")],
      responses: { "200": jsonResponse("Public profile", "PublicProfile") },
    },
  },
  "/api/movies/archive": {
    get: {
      summary: "Browse the Films archive",
      parameters: [
        { name: "genre", in: "query", schema: { type: "string" } },
        { name: "language", in: "query", schema: { type: "string" } },
        { name: "sort", in: "query", schema: { type: "string" } },
        { name: "period", in: "query", schema: { type: "string" } },
        { name: "page", in: "query", schema: { type: "integer" } },
        { name: "limit", in: "query", schema: { type: "integer" } },
      ],
      responses: { "200": jsonResponse("Film archive page", "FilmArchiveResponse") },
    },
  },
  "/api/serials/archive": {
    get: {
      summary: "Browse the TV archive",
      parameters: [
        { name: "genre", in: "query", schema: { type: "string" } },
        { name: "language", in: "query", schema: { type: "string" } },
        { name: "sort", in: "query", schema: { type: "string" } },
        { name: "period", in: "query", schema: { type: "string" } },
        { name: "page", in: "query", schema: { type: "integer" } },
        { name: "limit", in: "query", schema: { type: "integer" } },
      ],
      responses: { "200": jsonResponse("Series archive page", "SeriesArchiveResponse") },
    },
  },
  "/api/movies/{tmdbId}/detail": {
    get: {
      summary: "Get Film detail with reviews",
      parameters: [pathParam("tmdbId")],
      responses: { "200": jsonResponse("Film detail", "FilmDetailResponse"), "404": errorResponse("Not found") },
    },
  },
  "/api/serials/{tmdbId}/detail": {
    get: {
      summary: "Get Series detail with reviews",
      parameters: [pathParam("tmdbId")],
      responses: { "200": jsonResponse("Series detail", "SeriesDetailResponse"), "404": errorResponse("Not found") },
    },
  },
  "/api/diary": {
    post: {
      summary: "Log a watched Film",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      requestBody: jsonBody("CreateDiaryEntryInput"),
      responses: { "201": jsonResponse("Created diary entry", "CreateDiaryEntryResponse") },
    },
  },
  "/api/reviews/{id}": {
    get: {
      summary: "Get a review record",
      parameters: [pathParam("id")],
      responses: { "200": jsonResponse("Review record", "ReviewRecordResponse") },
    },
  },
  "/api/lists": {
    post: {
      summary: "Create a list",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      requestBody: jsonBody("CreateListInput"),
      responses: { "201": jsonResponse("Created list", "ListBase") },
    },
  },
  "/api/lists/{id}": {
    get: {
      summary: "Get a list with its entries",
      parameters: [pathParam("id")],
      responses: { "200": jsonResponse("List detail", "ListDetail") },
    },
  },
  "/api/social/feed/grouped": {
    get: {
      summary: "Following feed grouped by day",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      parameters: [
        { name: "limit", in: "query", schema: { type: "integer" } },
        { name: "cursor", in: "query", schema: { type: "string" } },
        { name: "mediaType", in: "query", schema: { type: "string" } },
        { name: "tz", in: "query", schema: { type: "string" } },
      ],
      responses: { "200": jsonResponse("Grouped feed page", "FeedPage") },
    },
  },
  "/api/interactions/{tmdbId}": {
    get: {
      summary: "Get the viewer's Film interaction state",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      parameters: [pathParam("tmdbId")],
      responses: { "200": jsonResponse("Interaction state", "MediaInteractionState") },
    },
    put: {
      summary: "Update the viewer's Film interaction",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      parameters: [pathParam("tmdbId")],
      requestBody: jsonBody("UpdateInteractionInput"),
      responses: { "200": jsonResponse("Updated interaction state", "MediaInteractionState") },
    },
  },
  "/api/notifications": {
    get: {
      summary: "List notifications (cursor paginated)",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      responses: { "200": jsonResponse("Notification page", "NotificationPage") },
    },
  },
  "/api/notifications/unread-count": {
    get: {
      summary: "Unread notification count",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      responses: { "200": jsonResponse("Unread count", "UnreadCount") },
    },
  },
  "/api/uploads/request": {
    post: {
      summary: "Request a presigned avatar upload URL",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      requestBody: jsonBody("UploadRequestInput"),
      responses: { "200": jsonResponse("Presigned upload", "UploadRequestResponse") },
    },
  },
  "/api/uploads/confirm": {
    post: {
      summary: "Confirm an uploaded avatar",
      security: [{ bearerAuth: [] }, { cookieAuth: [] }],
      requestBody: jsonBody("UploadConfirmInput"),
      responses: { "200": jsonResponse("Updated profile", "UploadConfirmResponse") },
    },
  },
  "/api/search": {
    get: {
      summary: "Search Films and Series",
      parameters: [{ name: "query", in: "query", required: true, schema: { type: "string" } }],
      responses: { "200": { description: "Search results", content: { "application/json": { schema: { type: "array", items: ref("UnifiedSearchResult") } } } } },
    },
  },
};

const document = {
  openapi: "3.1.0",
  info: {
    title: "Interis App API",
    version: "1.0.0",
    description:
      "Generated from @interis/contracts Zod schemas. App API evolves additively; see ADR 0008.",
  },
  servers: [
    { url: "https://api.interis.gorkemkaryol.dev" },
    { url: "http://localhost:5000" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      cookieAuth: { type: "apiKey", in: "cookie", name: "interis_access_token" },
    },
    schemas: Object.fromEntries(components.map((spec) => [spec.name, jsonSchema(spec)])),
  },
  paths,
};

const rendered = `${JSON.stringify(document, null, 2)}\n`;

if (CHECK) {
  const current = readFileSync(OPENAPI_PATH, "utf8");
  if (current !== rendered) {
    console.error("packages/contracts/openapi.json is stale — run pnpm contracts:sync");
    process.exit(1);
  }
  console.info("Contracts OpenAPI artifact is up to date.");
} else {
  writeFileSync(OPENAPI_PATH, rendered);
  console.info("Generated packages/contracts/openapi.json.");
}
