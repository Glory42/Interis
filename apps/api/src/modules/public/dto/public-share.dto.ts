import { z } from "zod";
import { tmdbIdSchema } from "../../../commons/validation/common.schemas";
import { YearReviewParamsSchema } from "../../year-review/dto/year-review.dto";
import type { ShareMeta } from "@interis/contracts";

export type { ShareMeta };

export const shareTmdbIdSchema = tmdbIdSchema.max(2_147_483_647);
export const shareSeasonNumberSchema = z.coerce.number().int().min(0).max(500);
export const sharePersonRoleSchema = z.enum(["actor", "director"]);
export const shareRecapParamsSchema = YearReviewParamsSchema;
