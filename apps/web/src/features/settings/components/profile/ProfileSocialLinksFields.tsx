import { useState, type ChangeEvent } from "react";
import { X } from "lucide-react";
import { SOCIAL_PLATFORM_META } from "@/features/profile/socials";
import {
  PROFILE_SOCIAL_PLATFORMS,
  type ProfileSocialPlatform,
  type ProfileSocials,
} from "@/types/api";

type ProfileSocialLinksFieldsProps = {
  values: ProfileSocials;
  onChange: (platform: ProfileSocialPlatform, value: string) => void;
};

const INPUT_CLASS =
  "w-full rounded-lg border bg-transparent px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-[color:var(--shell-accent)] shell-border shell-input";

const PLATFORM_SET = new Set<string>(PROFILE_SOCIAL_PLATFORMS);

const isProfileSocialPlatform = (value: string): value is ProfileSocialPlatform =>
  PLATFORM_SET.has(value);

const platformsWithValues = (values: ProfileSocials): ProfileSocialPlatform[] =>
  PROFILE_SOCIAL_PLATFORMS.filter((platform) => Boolean(values[platform]?.trim()));

export const ProfileSocialLinksFields = ({
  values,
  onChange,
}: ProfileSocialLinksFieldsProps) => {
  const [activePlatforms, setActivePlatforms] = useState<ProfileSocialPlatform[]>(
    () => platformsWithValues(values),
  );

  const orderedPlatforms = PROFILE_SOCIAL_PLATFORMS.filter((platform) =>
    activePlatforms.includes(platform),
  );
  const availablePlatforms = PROFILE_SOCIAL_PLATFORMS.filter(
    (platform) => !activePlatforms.includes(platform),
  );

  const handleAdd = (event: ChangeEvent<HTMLSelectElement>) => {
    const { value } = event.target;
    if (!isProfileSocialPlatform(value)) {
      return;
    }
    setActivePlatforms((current) =>
      current.includes(value) ? current : [...current, value],
    );
  };

  const handleRemove = (platform: ProfileSocialPlatform) => {
    setActivePlatforms((current) => current.filter((item) => item !== platform));
    onChange(platform, "");
  };

  return (
    <div className="border-t pt-4 shell-row-border">
      <div className="mb-3">
        <p className="text-xs font-medium shell-muted">Socials</p>
        <p className="mt-0.5 text-[11px] shell-muted">
          Handle or link. Add only the platforms you use.
        </p>
      </div>

      {orderedPlatforms.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {orderedPlatforms.map((platform) => {
            const { label, icon: Icon, placeholder } = SOCIAL_PLATFORM_META[platform];
            const inputId = `settings-social-${platform}`;
            const isUrlOnly = platform === "website" || platform === "discord";

            return (
              <div key={platform} className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={inputId}
                    className="mb-1 flex items-center gap-1.5 text-xs font-medium shell-muted"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </label>
                  <input
                    id={inputId}
                    type="text"
                    inputMode={isUrlOnly ? "url" : "text"}
                    autoComplete="off"
                    spellCheck={false}
                    className={INPUT_CLASS}
                    placeholder={placeholder}
                    value={values[platform] ?? ""}
                    onChange={(event) => onChange(platform, event.target.value)}
                    maxLength={200}
                  />
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${label}`}
                  onClick={() => handleRemove(platform)}
                  className="mb-px inline-flex h-[38px] w-9 shrink-0 items-center justify-center rounded-lg border shell-border shell-muted transition-colors hover:text-foreground"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="mt-3 max-w-xs">
        <label
          htmlFor="settings-social-add"
          className="mb-1 block text-xs font-medium shell-muted"
        >
          Add social
        </label>
        <select
          id="settings-social-add"
          value=""
          onChange={handleAdd}
          className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-[color:var(--shell-accent)] shell-border shell-input"
        >
          <option value="">Choose a platform…</option>
          {availablePlatforms.map((platform) => (
            <option key={platform} value={platform}>
              {SOCIAL_PLATFORM_META[platform].label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
