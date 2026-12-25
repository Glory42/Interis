// Infrastructure
export * from "./auth.entity";

// Modules — order matters for FK references:
// movies/serials → diary/reviews/interactions/lists → social/users
export * from "../../modules/films/films.entity";
export * from "../../modules/tv/tv.entity";
export * from "../../modules/media/media-translation.entity";
export * from "../../modules/people/people.entity";
export * from "../../modules/users/users.entity";
export * from "../../modules/diary/diary.entity";
export * from "../../modules/reviews/reviews.entity";
export * from "../../modules/interactions/interactions.entity";
export * from "../../modules/posts/posts.entity";
export * from "../../modules/social/social.entity";
export * from "../../modules/lists/lists.entity";
export * from "../../modules/moderation/moderation.entity";
export * from "../../modules/notifications/notifications.entity";
export * from "../../modules/push/push.entity";
export * from "../../modules/reports/reports.entity";
export * from "../../modules/admin/admin-audit-log.entity";
export * from "../../modules/watch-goals/watch-goals.entity";
