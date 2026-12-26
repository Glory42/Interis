import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import {
  DesktopGuestActions,
  DesktopSearchButton,
  NavbarBrand,
  NotificationsBell,
  PrimaryNavLinks,
  ProfileMenu,
} from "@/components/layout/navbar/AppNavbarParts";
import { GuestPreferencesMenu } from "@/components/layout/navbar/parts/GuestPreferencesMenu";
import { useAppNavbarController } from "@/components/layout/navbar/useAppNavbarController";

export const AppNavbar = () => {
  const { t } = useTranslation();
  const {
    user,
    isUserLoading,
    isLogoutPending,
    isSearchDialogOpen,
    isProfileMenuOpen,
    visiblePrimaryNavItems,
    pathname,
    profileMenuRef,
    profileImageUrl,
    profileInitial,
    closeProfileMenu,
    openProfileMenu,
    toggleProfileMenu,
    openSearchDialog,
    handleSignOut,
  } = useAppNavbarController();

  return (
    <>
      <header className="theme-navbar-shell theme-vt-chrome sticky top-0 z-40 border-b border-[color:var(--line)] [view-transition-name:navbar]">

        <div className="mx-auto grid h-11 md:h-14 w-full max-w-400 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4">
          <div className="col-start-1 flex min-w-0 items-center">
            <NavbarBrand />
          </div>

          <nav aria-label={t("nav.mainAria")} className="relative col-start-2 hidden min-w-0 items-center justify-center gap-4 md:flex">
            <PrimaryNavLinks items={visiblePrimaryNavItems} />
          </nav>

          <div className="col-start-3 flex min-w-0 items-center justify-end gap-3 self-stretch">
            <DesktopSearchButton
              isSearchDialogOpen={isSearchDialogOpen}
              onOpen={openSearchDialog}
            />
            <button
              type="button"
              onClick={openSearchDialog}
              aria-label={t("nav.search.openAria")}
              className="inline-flex size-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground sm:hidden"
            >
              <Search className="size-4" />
            </button>

            {isUserLoading ? (
              <span className="hidden font-mono text-[10px] text-muted-foreground lg:inline">
                {t("nav.navbar.loading")}
              </span>
            ) : null}

            {user ? <NotificationsBell /> : null}

            {user ? (
              <ProfileMenu
                user={user}
                profileImageUrl={profileImageUrl}
                profileInitial={profileInitial}
                isOpen={isProfileMenuOpen}
                isLogoutPending={isLogoutPending}
                onOpen={openProfileMenu}
                onToggle={toggleProfileMenu}
                onClose={closeProfileMenu}
                onSignOut={handleSignOut}
                menuRef={profileMenuRef}
              />
            ) : null}

            {!isUserLoading && !user ? <GuestPreferencesMenu key={pathname} /> : null}
            {!isUserLoading && !user ? <DesktopGuestActions /> : null}
          </div>
        </div>
      </header>
    </>
  );
};
