import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { themeCardPalette, wrapCardPaletteForPersona } from "@interis/theme";
import type { ShareImageThemeOption } from "@/components/share/share-types";
import { useSecretThemeUnlocked } from "@/features/theme/secret-theme";
import { listThemes } from "@/features/theme/theme-registry";
import { useActiveThemeId } from "@/features/theme/useIsRedRoomTheme";

// The wrap card can follow any unlocked Interis theme, or keep its own
// persona-coloured "wrap" palette.
export const useWrapShareThemes = (
  personaId?: string | null,
): {
  imageThemes: ShareImageThemeOption[];
  defaultImageThemeId: string;
} => {
  const { t } = useTranslation();
  const activeThemeId = useActiveThemeId();
  const secretUnlocked = useSecretThemeUnlocked();
  const imageThemes = useMemo<ShareImageThemeOption[]>(() => {
    const wrapPalette = wrapCardPaletteForPersona(personaId);
    return [
      {
        id: "wrap",
        label: t("shared.share.themeWrap"),
        swatches: [wrapPalette.bg, wrapPalette.fg, wrapPalette.accent],
      },
      ...listThemes(secretUnlocked).map((theme) => {
        const palette = themeCardPalette(theme.id);
        return {
          id: theme.id,
          label: theme.label,
          swatches: [palette.bg, palette.fg, palette.accent],
        };
      }),
    ];
  }, [personaId, secretUnlocked, t]);
  const defaultImageThemeId = imageThemes.some((theme) => theme.id === activeThemeId)
    ? activeThemeId
    : "wrap";
  return { imageThemes, defaultImageThemeId };
};
