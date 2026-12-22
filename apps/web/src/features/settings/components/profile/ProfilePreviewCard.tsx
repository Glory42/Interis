import { MapPin } from "lucide-react";
import { getProfileSocialLinks } from "@/features/profile/socials";
import type { ProfileSocials } from "@/types/api";

type ProfilePreviewCardProps = {
  username: string;
  location: string;
  bio: string;
  avatarUrl: string | null;
  socials: ProfileSocials;
};

export const ProfilePreviewCard = ({
  username,
  location,
  bio,
  avatarUrl,
  socials,
}: ProfilePreviewCardProps) => {
  const displayedUsername = username.trim() || "username";
  const displayedLocation = location.trim();
  const displayedBio = bio.trim();
  const socialLinks = getProfileSocialLinks(socials);
  const avatarInitial = displayedUsername.slice(0, 1).toUpperCase() || "U";

  return (
    <aside
      aria-label="Profile preview"
      className="sticky top-20 hidden self-start overflow-hidden rounded-[3px] border shell-border surface 2xl:block"
    >
      <div className="slate mono-meta uppercase">
        <span>Profile preview</span>
        <span>Public view</span>
      </div>
      <div className="space-y-4 p-5">
        <div className="flex items-start gap-3">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="size-14 shrink-0 rounded-full border-2 object-cover shell-border"
              style={{ backgroundColor: "color-mix(in srgb, var(--primary) 8%, transparent)" }}
            />
          ) : (
            <span
              className="inline-flex size-14 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xl font-bold shell-accent shell-border"
              style={{ backgroundColor: "color-mix(in srgb, var(--primary) 8%, transparent)" }}
            >
              {avatarInitial}
            </span>
          )}
          <div className="min-w-0 pt-0.5">
            <p className="user-text truncate text-base font-semibold text-foreground">{displayedUsername}</p>
            <p className="body-s truncate text-muted-foreground">{`@${displayedUsername}`}</p>
            {displayedLocation ? (
              <p className="body-s mt-1 flex items-center gap-1 text-muted-foreground">
                <MapPin className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{displayedLocation}</span>
              </p>
            ) : null}
          </div>
        </div>

        {displayedBio ? (
          <p className="user-text body-s whitespace-pre-line text-foreground/90 shell-bio">{displayedBio}</p>
        ) : (
          <p className="body-s italic text-muted-foreground">No bio yet.</p>
        )}

        {socialLinks.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 border-t pt-3 shell-row-border">
            {socialLinks.map(({ platform, label, icon: Icon, display }) => (
              <span
                key={platform}
                title={label}
                className="inline-flex max-w-full items-center gap-1.5 rounded-[3px] border px-2 py-1 text-[11px] text-muted-foreground shell-border"
              >
                <Icon className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{display}</span>
              </span>
            ))}
          </div>
        ) : (
          <p className="body-s border-t pt-3 text-muted-foreground shell-row-border">No social links yet.</p>
        )}
      </div>
    </aside>
  );
};
