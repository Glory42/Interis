import { z } from "zod";

const TMDBTranslationDataSchema = z
  .object({
    title: z.string().optional(),
    name: z.string().optional(),
    overview: z.string().optional(),
    tagline: z.string().optional(),
  })
  .passthrough();

const TMDBTranslationEntrySchema = z
  .object({
    iso_639_1: z.string().optional().default(""),
    iso_3166_1: z.string().optional().default(""),
    language: z.string().optional().default(""),
    data: TMDBTranslationDataSchema.optional(),
  })
  .passthrough();

export const TMDBTranslationsBlockSchema = z
  .object({
    translations: z.array(TMDBTranslationEntrySchema).default([]),
  })
  .passthrough();

export type TMDBTranslationsBlock = z.infer<typeof TMDBTranslationsBlockSchema>;
