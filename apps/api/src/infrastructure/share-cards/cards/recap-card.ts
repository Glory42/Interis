import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { loadCardImageList, loadCardImages } from "../share-card-image.helper";
import { avatar, box, cardFrame, clampChars, kicker, posterMosaic, statBlock, text } from "../share-card-elements";
import { CARD_COLORS, CARD_FONTS } from "../share-card-theme";
import { renderShareImage } from "../render-share-card";
import type { ShareCard } from "../share-card.types";
import { cardLabel, formatCardNumber, shareCardCopy } from "../share-card-copy";

export type RecapCardInput = {
  displayName: string;
  username: string;
  avatarUrl: string | null;
  year: number;
  // The current year reads as "so far".
  isPartialYear: boolean;
  // Headline numbers; empty for a year with no logs.
  stats: { label: string; value: number }[];
  // The top genre or director, e.g. { label: "Top director", value: "Agnès Varda" }.
  highlight: { label: string; value: string } | null;
  posterUrls: string[];
  locale?: Locale;
};

const POSTER = { width: 150, height: 225 };

export const renderRecapCard = async (input: RecapCardInput): Promise<ShareCard> => {
  const locale = input.locale ?? DEFAULT_LOCALE;
  const copy = shareCardCopy(locale);
  const posterUrls = input.posterUrls.slice(0, 4);
  const [own, posters] = await Promise.all([loadCardImages({ avatar: input.avatarUrl }), loadCardImageList(posterUrls)]);
  const heading = input.isPartialYear
    ? copy.recapPartialHeading(input.year)
    : copy.recapFullHeading(input.year);

  const body = box(
    { width: "100%", gap: 56 },
    box(
      { flexDirection: "column", flexGrow: 1, flexShrink: 1, width: 0, gap: 26 },
      box(
        { alignItems: "center", gap: 20 },
        avatar(own.images.avatar, input.displayName, 64, locale),
        box(
          { flexDirection: "column", gap: 4, flexShrink: 1 },
          text({ fontFamily: CARD_FONTS.display, fontSize: 30, lineHeight: 1.1, lineClamp: 1 }, clampChars(input.displayName, 30)),
          text({ fontFamily: CARD_FONTS.mono, fontSize: 18, color: CARD_COLORS.muted }, `@${input.username}`),
        ),
      ),
      text(
        { fontFamily: CARD_FONTS.display, fontSize: 64, lineHeight: 1, letterSpacing: -1.5, color: CARD_COLORS.primary },
        heading,
      ),
      input.stats.length > 0
        ? box(
            { gap: 48, marginTop: "auto" },
            ...input.stats.map((entry) =>
              statBlock({
                label: cardLabel(entry.label, locale),
                value: formatCardNumber(entry.value, locale),
                valueSize: 76,
                valueLineHeight: 1,
                valueLetterSpacing: -2,
                labelSize: 17,
                labelLetterSpacing: 2.5,
                gap: 4,
              }),
            ),
          )
        : text({ fontSize: 26, lineHeight: 1.4, color: CARD_COLORS.muted, marginTop: "auto" }, copy.recapEmpty),
      input.highlight &&
        box(
          { alignItems: "center", gap: 16 },
          kicker(cardLabel(input.highlight.label, locale), CARD_COLORS.primary),
          text({ fontFamily: CARD_FONTS.display, fontSize: 28, lineClamp: 1 }, clampChars(input.highlight.value, 40)),
        ),
    ),
    posterMosaic({
      images: posters.images,
      width: POSTER.width,
      height: POSTER.height,
      columnGap: 14,
      rowGap: 14,
    }),
  );

  const image = await renderShareImage(
    cardFrame({ kind: copy.yearInReview, accent: CARD_COLORS.primary, body, locale }),
  );
  return { image, complete: own.complete && posters.complete };
};
