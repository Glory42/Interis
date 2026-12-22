import { describe, expect, it } from "bun:test";
import { SHARE_CARD_KINDS } from "@interis/core";
import {
  getShareCardDefinition,
  SHARE_CARD_DEFINITIONS,
} from "../../../src/modules/public/services/share-card.registry";

describe("share card registry", () => {
  it("defines a route, id parser and renderer for every shared kind", () => {
    for (const kind of SHARE_CARD_KINDS) {
      const definition = getShareCardDefinition(kind);
      expect(definition.kind).toBe(kind);
      expect(definition.route.length).toBeGreaterThan(0);
      expect(typeof definition.render).toBe("function");
    }
  });

  it("derives and validates ids by card kind", () => {
    expect(SHARE_CARD_DEFINITIONS.review.idFromParams({ id: "abc" })).toBe("abc");
    expect(SHARE_CARD_DEFINITIONS.review.isValidId("abc")).toBe(true);
    expect(SHARE_CARD_DEFINITIONS.review.isValidId("")).toBe(false);
    expect(SHARE_CARD_DEFINITIONS.movie.isValidId("27205")).toBe(true);
    expect(SHARE_CARD_DEFINITIONS.movie.isValidId("abc")).toBe(false);

    const recap = SHARE_CARD_DEFINITIONS.recap;
    expect(recap.idFromParams({ username: "ana", year: "2025" })).toBe("ana/2025");
    expect(recap.isValidId("ana/2025")).toBe(true);
    expect(recap.isValidId("ana/1999")).toBe(false);
  });
});
