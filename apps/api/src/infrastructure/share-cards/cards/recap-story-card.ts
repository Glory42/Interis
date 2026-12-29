import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  SUPPORTED_THEME_IDS,
  isSupportedThemeId,
  themeCardPalette,
  type ThemeId,
  type WrapCardPalette,
  wrapCardPaletteForPersona,
} from "@interis/theme";
import { loadCardImageList, loadCardImages } from "../share-card-image.helper";
import { box, clampChars, h, text } from "../share-card-elements";
import { CARD_FONTS, STORY_CARD_HEIGHT, STORY_CARD_WIDTH } from "../share-card-theme";
import { renderShareImage } from "../render-share-card";
import type { ShareCard } from "../share-card.types";
import { cardLabel, cardUpper, formatCardNumber, shareCardCopy } from "../share-card-copy";

export type RecapStoryCardInput = {
  displayName: string;
  username: string;
  year: number;
  isPartialYear: boolean;
  personaId?: string;
  cardTheme?: string;
  persona: {
    name: string;
    tagline: string;
    description: string;
    traits: string[];
  };
  totals: { films: number; series: number; episodes: number; hours: number };
  avatarUrl: string | null;
  backdropUrl?: string | null;
  topFilmTitle?: string | null;
  posterUrls: string[];
  locale?: Locale;
};

type StoryPalette = WrapCardPalette;

const THEME_PALETTES = new Map<ThemeId, StoryPalette>(
  SUPPORTED_THEME_IDS.map((id) => [id, themeCardPalette(id)]),
);

export const isStoryCardThemeId = (value: string): value is "wrap" | ThemeId =>
  value === "wrap" || isSupportedThemeId(value);

const PADDING = 64;
const POSTER_WIDTH = 210;
const POSTER_HEIGHT = 315;
const POSTER_GAP = 14;

const rgba = (hex: string, alpha: number): string => {
  const value = hex.replace("#", "");
  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
};

export const storyAvatarInitial = (
  name: string,
  locale: Locale = DEFAULT_LOCALE,
): string => cardUpper(name.trim()[0] ?? "?", locale);

export const renderRecapStoryCard = async (input: RecapStoryCardInput): Promise<ShareCard> => {
  const locale = input.locale ?? DEFAULT_LOCALE;
  const copy = shareCardCopy(locale);
  const requestedTheme = input.cardTheme;
  const themePalette =
    requestedTheme && requestedTheme !== "wrap" && isSupportedThemeId(requestedTheme)
      ? THEME_PALETTES.get(requestedTheme)
      : undefined;
  const palette = themePalette ?? wrapCardPaletteForPersona(input.personaId);
  const posterUrls = input.posterUrls.slice(0, 8);
  const [own, posters] = await Promise.all([
    loadCardImages({ avatar: input.avatarUrl, backdrop: input.backdropUrl ?? null }),
    loadCardImageList(posterUrls),
  ]);
  const line = rgba(palette.fg, 0.16);
  const lineStrong = rgba(palette.accent, 0.34);
  const wallImages = Array.from({ length: 12 }, (_, index) => posters.images[index % Math.max(1, posters.images.length)] ?? null);
  const featuredPosters = posters.images.slice(0, 8);

  const avatar = own.images.avatar
    ? h("img", {
        src: own.images.avatar,
        width: 84,
        height: 84,
        style: { width: 84, height: 84, borderRadius: 84, objectFit: "cover", border: `2px solid ${rgba(palette.accent, 0.7)}` },
      })
    : box(
        {
          width: 84,
          height: 84,
          borderRadius: 84,
          backgroundColor: rgba(palette.fg, 0.08),
          border: `2px solid ${rgba(palette.accent, 0.65)}`,
          alignItems: "center",
          justifyContent: "center",
        },
        text({ fontFamily: CARD_FONTS.display, fontSize: 38, color: palette.accent }, storyAvatarInitial(input.displayName, locale)),
      );

  const trait = (label: string) =>
    box(
      {
        padding: "10px 18px",
        border: `1px solid ${lineStrong}`,
        borderRadius: 999,
        backgroundColor: rgba(palette.bg, 0.55),
        fontFamily: CARD_FONTS.mono,
        fontSize: 19,
        letterSpacing: 2,
        textTransform: "uppercase",
        color: palette.fg,
      },
      label,
    );

  const stat = (label: string, value: string, divider: boolean) =>
    box(
      {
        flex: 1,
        flexDirection: "column",
        gap: 6,
        paddingLeft: divider ? 24 : 0,
        borderLeft: divider ? `1px solid ${line}` : "none",
      },
      text({ fontFamily: CARD_FONTS.display, fontSize: 64, lineHeight: 1, letterSpacing: -2, color: palette.fg }, value),
      text({ fontFamily: CARD_FONTS.mono, fontSize: 18, letterSpacing: 2, color: palette.muted }, label),
    );

  const posterTile = (src: string | null, index: number) =>
    src
      ? h("img", {
          src,
          width: POSTER_WIDTH,
          height: POSTER_HEIGHT,
          style: {
            width: POSTER_WIDTH,
            height: POSTER_HEIGHT,
            objectFit: "cover",
            borderRadius: 3,
            border: `1px solid ${rgba(palette.fg, 0.24)}`,
          },
        })
      : box(
          {
            width: POSTER_WIDTH,
            height: POSTER_HEIGHT,
            borderRadius: 3,
            border: `1px solid ${lineStrong}`,
            backgroundColor: rgba(palette.fg, 0.06),
            alignItems: "center",
            justifyContent: "center",
          },
          text({ fontFamily: CARD_FONTS.mono, fontSize: 18, letterSpacing: 2, color: palette.muted }, `${copy.storyPosterPrefix} ${String(index + 1).padStart(2, "0")}`),
        );

  const body = box(
    {
      width: STORY_CARD_WIDTH,
      height: STORY_CARD_HEIGHT,
      position: "relative",
      flexDirection: "column",
      backgroundColor: palette.bg,
      color: palette.fg,
      fontFamily: CARD_FONTS.body,
      overflow: "hidden",
    },
    wallImages.some(Boolean)
      ? box(
          { position: "absolute", left: 0, top: 0, width: STORY_CARD_WIDTH, height: STORY_CARD_HEIGHT, flexDirection: "row", flexWrap: "wrap", opacity: 0.13 },
          ...wallImages.map((src, _index) =>
            box(
              { width: 360, height: 480, backgroundColor: palette.bg },
              src
                ? h("img", { src, width: 360, height: 480, style: { width: 360, height: 480, objectFit: "cover" } })
                : text({ color: palette.muted }, ""),
            ),
          ),
        )
      : null,
    own.images.backdrop
      ? h("img", {
          src: own.images.backdrop,
          width: STORY_CARD_WIDTH,
          height: STORY_CARD_HEIGHT,
          style: { position: "absolute", left: 0, top: 0, width: STORY_CARD_WIDTH, height: STORY_CARD_HEIGHT, objectFit: "cover", opacity: 0.22 },
        })
      : null,
    box({
      position: "absolute",
      left: 0,
      top: 0,
      width: STORY_CARD_WIDTH,
      height: STORY_CARD_HEIGHT,
      backgroundImage: `linear-gradient(155deg, ${rgba(palette.accent, 0.2)} 0%, transparent 42%), linear-gradient(335deg, ${rgba(palette.accent2, 0.14)} 0%, transparent 46%), linear-gradient(180deg, rgba(0,0,0,0.15) 0%, ${rgba(palette.bg, 0.82)} 46%, ${palette.bg} 100%)`,
    }),
    text(
      {
        position: "absolute",
        right: -28,
        bottom: 150,
        fontFamily: CARD_FONTS.display,
        fontSize: 340,
        lineHeight: 0.8,
        letterSpacing: -18,
        color: palette.accent,
        opacity: 0.07,
      },
      String(input.year),
    ),
    box(
      {
        position: "relative",
        width: "100%",
        height: "100%",
        flexDirection: "column",
        padding: PADDING,
        boxSizing: "border-box",
      },
      box(
        { width: "100%", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
        box(
          { flexDirection: "row", alignItems: "center", gap: 12 },
          box({ width: 10, height: 10, borderRadius: 5, backgroundColor: palette.accent }),
          text({ fontFamily: CARD_FONTS.mono, fontSize: 24, letterSpacing: 5, color: palette.fg }, "INTERIS"),
        ),
        text(
          { fontFamily: CARD_FONTS.mono, fontSize: 20, letterSpacing: 3, color: palette.accent },
          `${input.year} · ${copy.storyRecapSuffix}`,
        ),
      ),
      box(
        { width: "100%", flexDirection: "row", alignItems: "center", gap: 18, marginTop: 34 },
        avatar,
        box(
          { flexDirection: "column", gap: 3, minWidth: 0 },
          text({ fontFamily: CARD_FONTS.display, fontSize: 34, lineHeight: 1.1, color: palette.fg, width: "100%" }, clampChars(input.displayName, 28)),
          text({ fontFamily: CARD_FONTS.mono, fontSize: 21, color: palette.muted }, `@${input.username}`),
        ),
      ),
      box(
        { width: "100%", flexDirection: "column", marginTop: 46 },
        text({ fontFamily: CARD_FONTS.mono, fontSize: 24, letterSpacing: 4, color: palette.accent }, copy.storyThisYear),
        text(
          {
            width: "100%",
            marginTop: 14,
            fontFamily: CARD_FONTS.display,
            fontSize: 128,
            lineHeight: 0.86,
            letterSpacing: -5,
            textTransform: "uppercase",
            color: palette.fg,
          },
          clampChars(cardLabel(input.persona.name, locale), 28),
        ),
        text(
          {
            width: "100%",
            marginTop: 20,
            fontFamily: CARD_FONTS.body,
            fontSize: 38,
            lineHeight: 1.2,
            color: palette.fg,
          },
          clampChars(input.persona.tagline, 100),
        ),
        text(
          {
            width: "100%",
            marginTop: 12,
            fontFamily: CARD_FONTS.body,
            fontSize: 26,
            lineHeight: 1.45,
            color: palette.muted,
          },
          clampChars(input.persona.description, 230),
        ),
      ),
      box(
        { width: "100%", flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 22 },
        ...input.persona.traits.slice(0, 5).map((label) => trait(cardLabel(label, locale))),
      ),
      featuredPosters.length > 0
        ? box(
            { width: "100%", flexDirection: "column", marginTop: 30 },
            text({ fontFamily: CARD_FONTS.mono, fontSize: 19, letterSpacing: 4, color: palette.accent }, copy.storyYearInFrames),
            box(
              { width: "100%", flexDirection: "column", gap: 14, marginTop: 12, alignItems: "center" },
              ...[featuredPosters.slice(0, 4), featuredPosters.slice(4, 8)]
                .filter((row) => row.length > 0)
                .map((row, rowIndex) =>
                  box(
                    { flexDirection: "row", gap: POSTER_GAP, justifyContent: "center" },
                    ...row.map((src, index) => posterTile(src, rowIndex * 4 + index)),
                  ),
                ),
            ),
          )
        : null,
      input.topFilmTitle
        ? box(
            { width: "100%", flexDirection: "row", alignItems: "baseline", gap: 14, marginTop: 20 },
            text({ fontFamily: CARD_FONTS.mono, fontSize: 17, letterSpacing: 3, color: palette.accent }, copy.storyFilmOfYear),
            text({ fontFamily: CARD_FONTS.display, fontSize: 34, lineHeight: 1.05, color: palette.fg }, clampChars(input.topFilmTitle, 48)),
          )
        : null,
      box({ flexGrow: 1 }),
      box(
        { width: "100%", flexDirection: "row", marginTop: 20, paddingTop: 22, borderTop: `1px solid ${lineStrong}` },
        stat(copy.storyFilms, formatCardNumber(input.totals.films, locale), false),
        stat(copy.storySeries, formatCardNumber(input.totals.series, locale), true),
        stat(copy.storyEpisodes, formatCardNumber(input.totals.episodes, locale), true),
        stat(copy.storyHours, formatCardNumber(input.totals.hours, locale), true),
      ),
      box(
        { width: "100%", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 24 },
        text({ fontFamily: CARD_FONTS.mono, fontSize: 17, letterSpacing: 2, color: palette.muted }, input.isPartialYear ? copy.storyPartialFooter(input.year) : copy.storyFullFooter),
        text({ fontFamily: CARD_FONTS.mono, fontSize: 17, letterSpacing: 2, color: palette.muted }, "interis.gorkemkaryol.dev"),
      ),
    ),
  );

  const image = await renderShareImage(body, { width: STORY_CARD_WIDTH, height: STORY_CARD_HEIGHT });
  return { image, complete: own.complete && posters.complete };
};
