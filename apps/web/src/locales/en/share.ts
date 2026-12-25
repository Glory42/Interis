export const enShare = {
  mediaFallback: "{{title}} on Interis.",
  seasonLabel: "Season {{number}}",
  specialsLabel: "Specials",
  seasonTitle: "{{title}} · {{season}}",
  personActor: "Films and TV featuring {{name}} on Interis.",
  personDirector: "Films and TV directed by {{name}} on Interis.",
  recap: {
    partialTitle: "{{name}}'s {{year}} so far",
    fullTitle: "{{name}}'s {{year}} in review",
    emptyDescription: "{{name}}'s year in film and TV on Interis.",
    bodyNoHighlight: "{{counts}} on Interis.",
    bodyWithHighlight: "{{counts}} on Interis. {{highlight}}",
    filmOne: "{{formatted}} film",
    filmMany: "{{formatted}} films",
    seriesOne: "{{formatted}} series",
    seriesMany: "{{formatted}} series",
    hourOne: "{{formatted}} hour",
    hourMany: "{{formatted}} hours",
    join: "{{first}} and {{second}}",
    directorHighlight: "Top director: {{name}}.",
    genreHighlight: "Top genre: {{genre}}.",
  },
} as const;

export type EnShare = typeof enShare;
