import { apiRequest } from "@/lib/api-client";
import {
  updateInteractionInputSchema,
  mediaInteractionStateSchema,
  type MediaInteractionState,
  type UpdateInteractionInput,
} from "@/types/api";

export type FilmInteraction = MediaInteractionState;

export type UpdateFilmInteractionInput = UpdateInteractionInput;

export const getFilmInteraction = async (
  tmdbId: number,
): Promise<FilmInteraction> => {
  const response = await apiRequest<unknown>(`/api/interactions/${tmdbId}`, {
    method: "GET",
  });

  return mediaInteractionStateSchema.parse(response);
};

export const updateFilmInteraction = async (
  tmdbId: number,
  input: UpdateFilmInteractionInput,
): Promise<FilmInteraction> => {
  const payload = updateInteractionInputSchema.parse(input);
  const response = await apiRequest<unknown, UpdateInteractionInput>(
    `/api/interactions/${tmdbId}`,
    {
      method: "PUT",
      body: payload,
    },
  );

  return mediaInteractionStateSchema.parse(response);
};
