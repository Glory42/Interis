import {
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { Check, Link2, Pencil, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PROFILE_SOCIAL_PLATFORMS,
  PROFILE_SOCIAL_PLATFORM_CONFIG,
  detectSocialPlatformFromLink,
  type ProfileSocialPlatform,
} from "@interis/core";
import { getProfileSocialLinks, SOCIAL_PLATFORM_ICONS } from "@/components/profile/profile-socials";
import type { ProfileSocials } from "@/types/api";

type ProfileSocialLinksFieldsProps = {
  values: ProfileSocials;
  onChange: (platform: ProfileSocialPlatform, value: string) => void;
};

const platformsWithValues = (values: ProfileSocials): ProfileSocialPlatform[] =>
  PROFILE_SOCIAL_PLATFORMS.filter((platform) => Boolean(values[platform]?.trim()));

const fieldShell =
  "flex items-center gap-2 rounded-[3px] border border-transparent bg-[color-mix(in_srgb,var(--surface)_58%,var(--background))] px-3 py-2 transition-colors hover:bg-[color-mix(in_srgb,var(--surface)_68%,var(--background))] focus-within:border-[color:color-mix(in_srgb,var(--primary)_55%,transparent)]";

export const ProfileSocialLinksFields = ({
  values,
  onChange,
}: ProfileSocialLinksFieldsProps) => {
  const { t } = useTranslation();
  const [activePlatforms, setActivePlatforms] = useState<ProfileSocialPlatform[]>(
    () => platformsWithValues(values),
  );
  const [editingPlatform, setEditingPlatform] = useState<ProfileSocialPlatform | null>(null);
  const [linkValue, setLinkValue] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);

  // Website has its own field next to Location; the other platforms live here.
  const orderedPlatforms = PROFILE_SOCIAL_PLATFORMS.filter(
    (platform) => platform !== "website" && activePlatforms.includes(platform),
  );
  const displayByPlatform = new Map(
    getProfileSocialLinks(values).map((link) => [link.platform, link.display]),
  );
  const pendingDetection = linkValue.trim()
    ? detectSocialPlatformFromLink(linkValue)
    : null;
  const platformLabel = (platform: ProfileSocialPlatform) =>
    platform === "website"
      ? t("settings.profile.fields.website")
      : PROFILE_SOCIAL_PLATFORM_CONFIG[platform].label;

  const socialErrorMessage = (
    detection: Exclude<ReturnType<typeof detectSocialPlatformFromLink>, { ok: true }>,
  ): string => {
    const platform = detection.platform ? platformLabel(detection.platform) : "";
    const host = detection.host ?? "";
    switch (detection.code) {
      case "invalidHandle":
        return t("settings.profile.socials.errors.invalidHandle", { platform });
      case "wrongHost":
        return t("settings.profile.socials.errors.wrongHost", { platform });
      case "profileLinkOrHandle":
        return t("settings.profile.socials.errors.profileLinkOrHandle", { platform });
      case "pasteProfileLink":
        return t("settings.profile.socials.errors.pasteProfileLink");
      case "httpScheme":
        return t("settings.profile.socials.errors.httpScheme");
      case "invalidLink":
        return t("settings.profile.socials.errors.invalidLink");
      case "fullProfileLink":
        return t("settings.profile.socials.errors.fullProfileLink", { host });
      case "invalidProfile":
        return t("settings.profile.socials.errors.invalidProfile");
    }
  };

  const applyLink = (raw: string): boolean => {
    const detection = detectSocialPlatformFromLink(raw);
    if (!detection.ok) {
      setLinkError(socialErrorMessage(detection));
      return false;
    }

    if (detection.platform !== "website") {
      setActivePlatforms((current) =>
        current.includes(detection.platform)
          ? current
          : [...current, detection.platform],
      );
    }
    onChange(detection.platform, detection.url);
    setEditingPlatform(null);
    setLinkValue("");
    setLinkError(null);
    return true;
  };

  const handleAddLink = () => {
    if (!linkValue.trim()) {
      setLinkError(t("settings.profile.socials.emptyError"));
      return;
    }
    applyLink(linkValue);
  };

  const handleLinkChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLinkValue(event.target.value);
    if (linkError) {
      setLinkError(null);
    }
  };

  const handleLinkPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData("text").trim();
    if (!pasted) {
      return;
    }
    event.preventDefault();
    if (!applyLink(pasted)) {
      setLinkValue(pasted);
    }
  };

  const handleLinkKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") {
      return;
    }
    event.preventDefault();
    handleAddLink();
  };

  const handleRemove = (platform: ProfileSocialPlatform) => {
    setActivePlatforms((current) => current.filter((item) => item !== platform));
    if (editingPlatform === platform) {
      setEditingPlatform(null);
    }
    onChange(platform, "");
  };

  const pendingLabel =
    pendingDetection?.ok ? platformLabel(pendingDetection.platform) : null;

  const finishEditing = () => {
    setEditingPlatform(null);
  };

  return (
    <section aria-label={t("settings.profile.socials.title")} className="min-w-0">
      <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
        <Link2 aria-hidden className="size-3 text-[color:var(--faint)]" />
        {t("settings.profile.socials.title")}
      </span>

      {orderedPlatforms.length > 0 ? (
        <div className="grid gap-2.5 md:grid-cols-2">
          {orderedPlatforms.map((platform) => {
            const Icon = SOCIAL_PLATFORM_ICONS[platform];
            const label = platformLabel(platform);
            const inputId = `settings-social-${platform}`;
            const isEditing = editingPlatform === platform;
            const rawValue = values[platform] ?? "";
            const display =
              displayByPlatform.get(platform) ??
              (rawValue.trim() || t("settings.profile.socials.emptyValue"));

            return (
              <div key={platform} className="min-w-0">
                {isEditing ? (
                  <label
                    htmlFor={inputId}
                    className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-foreground"
                  >
                    <Icon aria-hidden className="size-3 text-[color:var(--faint)]" />
                    {label}
                  </label>
                ) : (
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <Icon aria-hidden className="size-3 text-[color:var(--faint)]" />
                    {label}
                  </p>
                )}
                <div className={fieldShell}>
                  {isEditing ? (
                    <input
                      id={inputId}
                      type="text"
                      autoFocus
                      autoComplete="off"
                      spellCheck={false}
                      className="user-text min-w-0 flex-1 border-0 bg-transparent p-0 text-[13px] text-foreground focus:outline-none"
                      value={rawValue}
                      onChange={(event) => onChange(platform, event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          finishEditing();
                        }
                      }}
                      onBlur={(event) => {
                        const next = event.relatedTarget;
                        const wrapper = event.currentTarget.parentElement?.parentElement;
                        if (!(next instanceof Node) || !wrapper?.contains(next)) {
                          finishEditing();
                        }
                      }}
                      maxLength={200}
                    />
                  ) : (
                    <p className="user-text min-w-0 flex-1 truncate text-[13px] text-foreground">
                      {display}
                    </p>
                  )}
                  <div className="flex shrink-0 items-center gap-0.5">
                    {isEditing ? (
                      <button
                        type="button"
                        aria-label={t("settings.profile.socials.doneEditingAria", { platform: label })}
                        onClick={finishEditing}
                        className="inline-flex size-6 items-center justify-center rounded-[2px] text-muted-foreground/75 transition-colors hover:bg-foreground/5 hover:text-foreground"
                      >
                        <Check className="size-3.5" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={t("settings.profile.socials.editAria", { platform: label })}
                        onClick={() => setEditingPlatform(platform)}
                        className="inline-flex size-6 items-center justify-center rounded-[2px] text-muted-foreground/75 transition-colors hover:bg-foreground/5 hover:text-foreground"
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={t("settings.profile.socials.removeAria", { platform: label })}
                      onClick={() => handleRemove(platform)}
                      className="inline-flex size-6 items-center justify-center rounded-[2px] text-muted-foreground/65 transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className={`${fieldShell} mt-2.5`}>
        <Plus aria-hidden className="size-3.5 shrink-0 text-primary" />
        <input
          id="settings-social-add"
          type="text"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 border-0 bg-transparent py-1 text-[13px] text-foreground placeholder:text-[color:var(--faint)] focus:outline-none"
          placeholder={t("settings.profile.socials.addPlaceholder")}
          aria-label={t("settings.profile.socials.addAria")}
          value={linkValue}
          onChange={handleLinkChange}
          onPaste={handleLinkPaste}
          onKeyDown={handleLinkKeyDown}
          maxLength={200}
          aria-invalid={linkError ? true : undefined}
          aria-describedby={linkError ? "settings-social-add-error" : undefined}
        />
        {pendingLabel ? (
          <span className="hidden shrink-0 font-mono text-[8.5px] tracking-[0.06em] text-muted-foreground uppercase sm:inline">
            {pendingLabel}
          </span>
        ) : null}
        <Button
          type="button"
          size="md"
          variant="outline"
          onClick={handleAddLink}
          disabled={!linkValue.trim()}
          className="h-7 shrink-0 border-0 bg-transparent px-2 font-mono text-[9px] font-semibold tracking-[0.08em] text-primary uppercase hover:bg-primary/10"
        >
          {t("settings.profile.socials.addButton")}
        </Button>
      </div>

      {linkError ? (
        <p id="settings-social-add-error" role="alert" className="mt-1.5 text-xs text-destructive">
          {linkError}
        </p>
      ) : null}
    </section>
  );
};
