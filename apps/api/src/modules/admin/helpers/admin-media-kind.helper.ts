import type { MediaType } from "../../media/constants/media-type.constant";

// Wire/admin names: cache tools and audit rows call Films "movie" and Series "serial".
export type AdminMediaKind = "movie" | "serial";

export const ADMIN_MEDIA_KIND_TO_MEDIA_TYPE: Record<AdminMediaKind, MediaType> = {
  movie: "movie",
  serial: "tv",
};
