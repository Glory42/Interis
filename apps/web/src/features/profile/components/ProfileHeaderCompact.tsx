import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { formatJoinedDate, getProfileDisplayName } from "@/features/profile/utils/profile.utils";
import { getProfileSocialLinks } from "@/components/profile/profile-socials";
import { formatNumber } from "@/lib/format-locale";
import { favoriteGenreLabel } from "@/lib/favorite-genre-label";
import { socialPlatformLabel } from "@/lib/social-platform-label";
import type { PublicProfile } from "@/types/api";

type ProfileHeaderCompactProps = {
  profile: PublicProfile;
  headerAction?: ReactNode;
  actionError?: string | null;
  stats: {
    logged: number;
    reviews: number;
    following: number;
    followers: number;
  };
  onFollowingClick?: () => void;
  onFollowersClick?: () => void;
};

const Count = ({ value, label, onClick }: { value: number; label: string; onClick?: () => void }) => {
  const content = (
    <>
      <b className="font-semibold text-foreground">{formatNumber(value)}</b> {label}
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className="underline decoration-[color:var(--line-strong)] underline-offset-4 hover:text-foreground">
      {content}
    </button>
  ) : (
    <span>{content}</span>
  );
};

// Name, one line of counts, then only what the person filled in; nothing is padded with filler.
export const ProfileHeaderCompact = ({
  profile,
  headerAction,
  actionError,
  stats,
  onFollowingClick,
  onFollowersClick,
}: ProfileHeaderCompactProps) => {
  const { t } = useTranslation();
  const displayName = getProfileDisplayName(profile);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const avatarUrl = profile.avatarUrl && profile.avatarUrl !== failedAvatarUrl ? profile.avatarUrl : null;
  const joined = profile.createdAt ? new Date(profile.createdAt) : null;
  const bio = profile.bio?.trim();
  const location = profile.location?.trim();
  const genres = profile.favoriteGenres ?? [];
  const socials = getProfileSocialLinks(profile.socials);

  return (
    <div className="rounded-[3px] border border-[color:var(--line)]">
      <div className="slate mono-meta rounded-t-[3px] uppercase">
        <span>{t("profile.header.slate", { username: profile.username })}</span>
        {joined && !Number.isNaN(joined.getTime()) && profile.createdAt ? (
          <span>{t("profile.header.joined", { date: formatJoinedDate(profile.createdAt) })}</span>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt=""
            className="size-16 shrink-0 rounded-full object-cover sm:size-[76px]"
            onError={() => setFailedAvatarUrl(avatarUrl)}
          />
        ) : (
          <span className="display-3 inline-flex size-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary sm:size-[76px]">
            {profile.username.slice(0, 1).toLowerCase() || "u"}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <h1 className="user-text display-2 leading-none text-foreground">{displayName}</h1>
          <p className="mono-meta mt-2 text-muted-foreground">
            <Count value={stats.logged} label={t("profile.header.logged")} />
            {" · "}
            <Count value={stats.reviews} label={t("profile.header.reviews")} />
            {" · "}
            <Count value={stats.following} label={t("profile.header.following")} onClick={onFollowingClick} />
            {" · "}
            <Count value={stats.followers} label={t("profile.header.followers")} onClick={onFollowersClick} />
          </p>
          {bio ? <p className="user-text body mt-2.5 max-w-xl text-foreground">{bio}</p> : null}
          {location || genres.length > 0 ? (
            <p className="user-text body-s mt-1 text-muted-foreground">
              {location ? `◎ ${location}` : null}
              {location && genres.length > 0 ? " · " : null}
              {genres.length > 0 ? (
                <>
                  <span className="text-primary">{t("profile.header.enjoys")}</span>{" "}
                  {genres.map(favoriteGenreLabel).join(" · ")}
                </>
              ) : null}
            </p>
          ) : null}
          {socials.length > 0 ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {socials.map(({ platform, icon: Icon, url, display }) => {
                const socialLabel = socialPlatformLabel(platform);
                return (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label={t("profile.header.socialAria", { label: socialLabel, display })}
                    title={socialLabel}
                    className="user-text body-s inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{display}</span>
                  </a>
                );
              })}
            </div>
          ) : null}
          {actionError ? (
            <p className="body-s mt-3 rounded-[3px] border border-[color:var(--danger)]/40 bg-[color:var(--danger)]/10 px-3 py-2 text-[color:var(--danger)]">
              {actionError}
            </p>
          ) : null}
        </div>

        {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
      </div>
    </div>
  );
};
