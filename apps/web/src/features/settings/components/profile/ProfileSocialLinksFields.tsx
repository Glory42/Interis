import {
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { Check, Pencil, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PROFILE_SOCIAL_PLATFORMS,
  PROFILE_SOCIAL_PLATFORM_CONFIG,
  detectSocialPlatformFromLink,
  type ProfileSocialPlatform,
} from "@interis/core";
import { getProfileSocialLinks, SOCIAL_PLATFORM_ICONS } from "@/features/profile/socials";
import type { ProfileSocials } from "@/types/api";

type ProfileSocialLinksFieldsProps = {
  values: ProfileSocials;
  onChange: (platform: ProfileSocialPlatform, value: string) => void;
};

const platformsWithValues = (values: ProfileSocials): ProfileSocialPlatform[] =>
  PROFILE_SOCIAL_PLATFORMS.filter((platform) => Boolean(values[platform]?.trim()));

export const ProfileSocialLinksFields = ({
  values,
  onChange,
}: ProfileSocialLinksFieldsProps) => {
  const [activePlatforms, setActivePlatforms] = useState<ProfileSocialPlatform[]>(
    () => platformsWithValues(values),
  );
  const [editingPlatform, setEditingPlatform] = useState<ProfileSocialPlatform | null>(null);
  const [linkValue, setLinkValue] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);

  const orderedPlatforms = PROFILE_SOCIAL_PLATFORMS.filter((platform) =>
    activePlatforms.includes(platform),
  );
  const displayByPlatform = new Map(
    getProfileSocialLinks(values).map((link) => [link.platform, link.display]),
  );
  const pendingDetection = linkValue.trim()
    ? detectSocialPlatformFromLink(linkValue)
    : null;

  const applyLink = (raw: string): boolean => {
    const detection = detectSocialPlatformFromLink(raw);
    if (!detection.ok) {
      setLinkError(detection.message);
      return false;
    }

    setActivePlatforms((current) =>
      current.includes(detection.platform)
        ? current
        : [...current, detection.platform],
    );
    onChange(detection.platform, detection.url);
    setEditingPlatform(null);
    setLinkValue("");
    setLinkError(null);
    return true;
  };

  const handleAddLink = () => {
    if (!linkValue.trim()) {
      setLinkError("Paste a profile link, like https://instagram.com/yourname.");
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

  return (
    <section aria-label="Social links">
      <div className="mb-3">
        <h3 className="kicker text-muted-foreground">Socials</h3>
        <p className="body-s mt-1 shell-muted">
          Paste a profile link and we&apos;ll detect the platform; other links become your website.
        </p>
      </div>

      <div className="rounded-[3px] border border-dashed p-2 transition-colors focus-within:border-solid focus-within:border-[color:var(--shell-accent)] shell-border">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[2px] border bg-[color:var(--shell-bg)] shell-border">
            <Plus className="size-3.5 shell-accent" aria-hidden="true" />
          </span>
          <input
            id="settings-social-add"
            type="text"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 border-0 bg-transparent px-1 py-1.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
            placeholder="Paste any profile link…"
            aria-label="Add social"
            value={linkValue}
            onChange={handleLinkChange}
            onPaste={handleLinkPaste}
            onKeyDown={handleLinkKeyDown}
            maxLength={200}
            aria-invalid={linkError ? true : undefined}
            aria-describedby={linkError ? "settings-social-add-error" : undefined}
          />
          {pendingDetection?.ok ? (
            <span className="hidden items-center gap-1.5 rounded-[2px] border px-1.5 py-1 text-[10px] font-medium text-muted-foreground shell-border sm:inline-flex">
              {(() => {
                const Icon = SOCIAL_PLATFORM_ICONS[pendingDetection.platform];
                const { label } = PROFILE_SOCIAL_PLATFORM_CONFIG[pendingDetection.platform];
                return (
                  <>
                    <Icon className="size-3" aria-hidden="true" />
                    {label}
                  </>
                );
              })()}
            </span>
          ) : null}
          <Button
            type="button"
            size="md"
            variant="outline"
            onClick={handleAddLink}
            disabled={!linkValue.trim()}
            className="border-[color:var(--shell-accent)]/45 text-[color:var(--shell-accent)] hover:border-[color:var(--shell-accent)] hover:bg-primary/10"
          >
            Add link
          </Button>
        </div>
      </div>
      {linkError ? (
        <p id="settings-social-add-error" role="alert" className="mt-1.5 text-xs text-destructive">
          {linkError}
        </p>
      ) : null}

      {orderedPlatforms.length > 0 ? (
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {orderedPlatforms.map((platform) => {
            const Icon = SOCIAL_PLATFORM_ICONS[platform];
            const { label } = PROFILE_SOCIAL_PLATFORM_CONFIG[platform];
            const inputId = `settings-social-${platform}`;
            const isEditing = editingPlatform === platform;
            const rawValue = values[platform] ?? "";
            const display = displayByPlatform.get(platform) ?? (rawValue.trim() || "No link set");

            return (
              <div
                key={platform}
                className="flex items-center gap-3 rounded-[3px] border bg-background/35 px-3 py-2 transition-colors focus-within:border-[color:var(--shell-accent)] hover:border-[color:var(--line-strong)] shell-border"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[2px] border bg-[color:var(--shell-bg)] shell-border">
                  <Icon className="size-4 shell-accent" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <label
                      htmlFor={inputId}
                      className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                    >
                      {label}
                    </label>
                  ) : (
                    <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      {label}
                    </p>
                  )}
                  {isEditing ? (
                    <input
                      id={inputId}
                      type="text"
                      autoFocus
                      autoComplete="off"
                      spellCheck={false}
                      className="mt-0.5 w-full border-0 bg-transparent p-0 text-sm text-foreground focus:outline-none"
                      value={rawValue}
                      onChange={(event) => onChange(platform, event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          setEditingPlatform(null);
                        }
                      }}
                      maxLength={200}
                    />
                  ) : (
                    <p className="user-text mt-0.5 truncate text-sm text-foreground">{display}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  {isEditing ? (
                    <button
                      type="button"
                      aria-label={`Done editing ${label}`}
                      onClick={() => setEditingPlatform(null)}
                      className="inline-flex size-7 items-center justify-center rounded-[3px] text-muted-foreground/70 transition-colors hover:bg-foreground/5 hover:text-foreground"
                    >
                      <Check className="size-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Edit ${label}`}
                      onClick={() => setEditingPlatform(platform)}
                      className="inline-flex size-7 items-center justify-center rounded-[3px] text-muted-foreground/70 transition-colors hover:bg-foreground/5 hover:text-foreground"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${label}`}
                    onClick={() => handleRemove(platform)}
                    className="inline-flex size-7 items-center justify-center rounded-[3px] text-muted-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
};
