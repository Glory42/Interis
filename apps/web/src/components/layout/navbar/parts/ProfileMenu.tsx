import { useState, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { dropdownItemClass } from "@/components/layout/navbar/navbar.constants";
import type { NavbarUser } from "@/components/layout/navbar/parts/types";
import { ProfilePreferencesMenu } from "@/components/layout/navbar/parts/ProfilePreferencesMenu";

type ProfileMenuProps = {
  user: NavbarUser;
  profileImageUrl: string | null;
  profileInitial: string;
  isOpen: boolean;
  isLogoutPending: boolean;
  onOpen: () => void;
  onToggle: () => void;
  onClose: () => void;
  onSignOut: () => void | Promise<void>;
  menuRef: RefObject<HTMLDivElement | null>;
};

export const ProfileMenu = ({
  user,
  profileImageUrl,
  profileInitial,
  isOpen,
  isLogoutPending,
  onOpen,
  onToggle,
  onClose,
  onSignOut,
  menuRef,
}: ProfileMenuProps) => {
  const { t } = useTranslation();
  const [failedProfileImageUrl, setFailedProfileImageUrl] = useState<string | null>(null);
  const shouldShowProfileImage = Boolean(
    profileImageUrl && profileImageUrl !== failedProfileImageUrl,
  );

  return (
    <div ref={menuRef} className="relative self-stretch flex items-center" onMouseEnter={onOpen}>
      <button
        type="button"
        onClick={onToggle}
        className="flex max-w-[10rem] items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={t("nav.profileMenu.openAria")}
      >
        {shouldShowProfileImage ? (
          <img
            src={profileImageUrl ?? undefined}
            alt={t("nav.profileMenu.avatarAlt", { username: user.username })}
            className="h-4 w-4 rounded-full border object-cover"
            style={{ borderColor: "var(--line-strong)" }}
            onError={() => {
              setFailedProfileImageUrl(profileImageUrl);
            }}
          />
        ) : (
          <span
            className="grid h-4 w-4 shrink-0 place-items-center rounded-full border font-display text-[9px] leading-none font-bold"
            style={{
              borderColor: "var(--line-strong)",
              background: "color-mix(in srgb, var(--primary) 14%, transparent)",
              color: "var(--fg)",
            }}
          >
            {profileInitial}
          </span>
        )}
        <span className="hidden max-w-[5.5rem] truncate sm:inline">{user.username}</span>
      </button>

      {isOpen ? (
        <div
          className="absolute right-0 top-[calc(100%-1px)] z-50 w-44 rounded-xl border bg-popover/95 p-1 backdrop-blur-md animate-fade-up"
          style={{ borderColor: "color-mix(in srgb, var(--primary) 30%, transparent)" }}
          role="menu"
          aria-label={t("nav.profileMenu.menuAria")}
        >
          <Link
            to="/profile/$username"
            params={{ username: user.username }}
            viewTransition
            className={dropdownItemClass}
            onClick={onClose}
          >
            {t("nav.profileMenu.profile")}
          </Link>
          {user.isAdmin ? (
            <Link
              to="/admin"
              viewTransition
              className={dropdownItemClass}
              onClick={onClose}
            >
              {t("nav.profileMenu.admin")}
            </Link>
          ) : null}
          <Link
            to="/settings"
            viewTransition
            className={dropdownItemClass}
            onClick={onClose}
          >
            {t("nav.profileMenu.settings")}
          </Link>
          <ProfilePreferencesMenu />
          <button
            type="button"
            onClick={() => void onSignOut()}
            disabled={isLogoutPending}
            className={dropdownItemClass}
          >
            {isLogoutPending
              ? t("nav.profileMenu.signingOut")
              : t("nav.profileMenu.signOut")}
          </button>
        </div>
      ) : null}
    </div>
  );
};
