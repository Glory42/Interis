import { useState } from "react";
import type { ThemeId } from "@interis/theme";
import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useUpdateMyTheme } from "@/features/theme/hooks/useTheme";
import { getDefaultThemeId, listThemes, resolveThemeId, type ThemeDefinition } from "@/features/theme/theme-registry";
import { useSecretThemeUnlocked } from "@/features/theme/secret-theme";
import { SettingsSectionHeader } from "@/features/settings/components/SettingsSectionHeader";
import { SettingsSaveStatus } from "@/features/settings/components/SettingsSaveStatus";
import { cn } from "@/lib/utils";
import { applyAndPersistTheme } from "@/features/theme/theme-runtime";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import type { TranslationKey } from "@/features/locale/i18n";

const THEME_DESCRIPTION_KEYS: Record<ThemeId, TranslationKey> = {
  "rose-pine": "themes.descriptions.rosePine",
  "null-log": "themes.descriptions.nullLog",
  nitrate: "themes.descriptions.nitrate",
  "this-is-cinema": "themes.descriptions.thisIsCinema",
  "red-room": "themes.descriptions.redRoom",
};

export const SettingsThemeSection = () => {
  const { t } = useTranslation();
  const { user, isUserLoading } = useAuth();
  const updateThemeMutation = useUpdateMyTheme();
  const secretThemeUnlocked = useSecretThemeUnlocked();

  const resolvedThemeId = resolveThemeId(user?.themeId);
  const [savedThemeId, setSavedThemeId] = useState(resolvedThemeId);
  const [selectedThemeId, setSelectedThemeId] = useState(resolvedThemeId);
  const [prevResolvedThemeId, setPrevResolvedThemeId] = useState(resolvedThemeId);
  const [themeError, setThemeError] = useState<string | null>(null);
  const [themeSuccess, setThemeSuccess] = useState<string | null>(null);

  // Sync when the account theme changes outside this section (e.g. the navbar).
  if (resolvedThemeId !== prevResolvedThemeId) {
    setPrevResolvedThemeId(resolvedThemeId);
    setSavedThemeId(resolvedThemeId);
    setSelectedThemeId(resolvedThemeId);
    if (resolvedThemeId !== selectedThemeId) {
      setThemeError(null);
      setThemeSuccess(null);
    }
  }

  if (isUserLoading || !user) {
    return <SettingsSectionSkeleton label={t("settings.theme.loading")} />;
  }

  const isDirty = selectedThemeId !== savedThemeId;
  const isSaving = updateThemeMutation.isPending;

  const handleSelectTheme = (themeId: string) => {
    if (isSaving) return;
    setThemeError(null);
    setThemeSuccess(null);
    setSelectedThemeId(themeId);
  };

  const handleSaveTheme = async () => {
    if (!isDirty || isSaving) return;
    setThemeError(null);
    setThemeSuccess(null);

    try {
      const persistedThemeId = await updateThemeMutation.mutateAsync(selectedThemeId);
      const appliedThemeId = applyAndPersistTheme(persistedThemeId);
      setSavedThemeId(appliedThemeId);
      setSelectedThemeId(appliedThemeId);
      setThemeSuccess(t("settings.status.saved"));
    } catch (error) {
      setThemeError(
        localizedApiErrorMessage(error) ?? t("settings.theme.saveError"),
      );
    }
  };

  const themeOptions = listThemes(secretThemeUnlocked);
  const defaultThemeId = getDefaultThemeId();

  return (
    <section>
      <SettingsSectionHeader
        title={t("settings.theme.title")}
        description={t("settings.theme.description")}
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3.5">
        {themeOptions.map((theme) => (
          <ThemeCard
            key={theme.id}
            theme={theme}
            isSelected={theme.id === selectedThemeId}
            isSaved={theme.id === savedThemeId}
            isDefault={theme.id === defaultThemeId}
            disabled={isSaving}
            onSelect={() => handleSelectTheme(theme.id)}
          />
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[color:var(--line)] pt-5">
        <Button
          type="button"
          size="md"
          disabled={!isDirty || isSaving}
          onClick={() => void handleSaveTheme()}
        >
          {isSaving
            ? t("settings.status.savingDots")
            : t("settings.actions.saveChanges")}
        </Button>
        <SettingsSaveStatus
          error={themeError}
          isSaving={isSaving}
          success={themeSuccess}
          hint={isDirty && !isSaving ? t("settings.status.unsavedChanges") : null}
          className="min-w-0"
        />
      </div>
    </section>
  );
};

type ThemeCardProps = {
  theme: ThemeDefinition;
  isSelected: boolean;
  isSaved: boolean;
  isDefault: boolean;
  disabled: boolean;
  onSelect: () => void;
};

const ThemeCard = ({
  theme,
  isSelected,
  isSaved,
  isDefault,
  disabled,
  onSelect,
}: ThemeCardProps) => {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex min-w-0 flex-col gap-2.5 rounded-[4px] border bg-[color-mix(in_srgb,var(--surface)_24%,transparent)] p-2.5 pb-3 text-left transition-[border-color,transform,box-shadow] disabled:cursor-wait",
        isSelected
          ? "border-[color:color-mix(in_srgb,var(--primary)_68%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary)_55%,transparent)]"
          : "border-[color:var(--line)] hover:border-[color:var(--line-strong)]",
      )}
    >
      <span
        data-theme-preview={theme.id}
        aria-hidden
        className="block overflow-hidden rounded-[2px] border border-[color:var(--line)] bg-[color:var(--background)] text-[color:var(--foreground)]"
      >
        <span className="flex items-center justify-between gap-1.5 bg-[color:var(--popover)] px-2.5 py-1.5 font-mono text-[6.5px] font-semibold tracking-[0.1em] text-[color:var(--muted-foreground)] uppercase">
          <span className="inline-flex items-center gap-1">
            <i className="block size-[5px] rounded-full bg-[color:var(--primary)]" />
            Interis
          </span>
          <span>{t("settings.theme.preview.diary")}</span>
        </span>
        <span className="flex h-[78px] flex-col justify-center gap-1 bg-[color:var(--card)] px-2.5">
          <span className="font-display text-[17px] leading-none font-bold tracking-tight text-[color:var(--foreground)]">
            {t("settings.theme.preview.screeningRoom")}
          </span>
          <span className="font-mono text-[7px] text-[color:var(--muted-foreground)]">
            {t("settings.theme.preview.meta")}
          </span>
          <span className="mt-1 flex gap-1">
            <i className="block h-1 w-8 rounded-[1px] bg-[color:var(--primary)]" />
            <i className="block h-1 w-4 rounded-[1px] bg-[color:var(--accent)]" />
          </span>
        </span>
      </span>

      <span className="min-w-0">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] font-semibold text-foreground">{theme.label}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[8px] font-semibold tracking-[0.07em] text-[color:var(--faint)] uppercase">
            {isSaved ? (
              <>
                <Check aria-hidden className="size-2.5 text-primary" />
                <span className="text-primary">{t("settings.theme.current")}</span>
              </>
            ) : isSelected ? (
              <span className="text-primary">{t("settings.theme.selected")}</span>
            ) : theme.secret ? (
              <span>{t("settings.theme.secret")}</span>
            ) : isDefault ? (
              <span>{t("settings.theme.default")}</span>
            ) : null}
          </span>
        </span>
        <span className="mt-1 block text-[11px] leading-[1.45] text-muted-foreground">
          {t(THEME_DESCRIPTION_KEYS[theme.id])}
        </span>
        <span className="mt-2 flex gap-1.5" aria-hidden>
          {(theme.preview?.swatches ?? []).map((color) => (
            <i
              key={color}
              className="block size-3 rounded-full border border-[color:var(--line-strong)]"
              style={{ background: color }}
            />
          ))}
        </span>
      </span>
    </button>
  );
};
