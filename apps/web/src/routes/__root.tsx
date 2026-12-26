import type { QueryClient } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  createRootRouteWithContext,
  useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppNavbar } from "@/components/layout/AppNavbar";
import { NotFoundPage } from "@/components/layout/NotFoundPage";
import { MobileTabBar } from "@/components/layout/navbar/parts/MobileTabBar";
import { Toaster } from "@/components/ui/Toaster";
import { EasterEggProvider } from "@/features/easter-eggs/EasterEggProvider";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLocale } from "@/features/locale/useLocale";
import { translate } from "@/features/locale/i18n";
import { useLocaleAccountSync } from "@/features/locale/hooks/useLocaleAccountSync";
import { usePushMessages } from "@/features/push/hooks/usePushMessages";
import { useSecretThemeAccountSync } from "@/features/theme/useSecretThemeAccountSync";
import { useThemeFavicon } from "@/features/theme/useThemeFavicon";
import { GlobalSearchDialogProvider } from "@/features/search/components/GlobalSearchDialogProvider";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";
import { useAuthSessionRedirect } from "@/lib/router/useAuthSessionRedirect";
import { cn } from "@/lib/utils";

type RouterContext = {
  queryClient: QueryClient;
};

const RootLayout = () => {
  const locale = useLocale();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { user } = useAuth();
  useAuthSessionRedirect();
  useLocaleAccountSync();
  usePushMessages();
  useSecretThemeAccountSync();
  useThemeFavicon();
  const isGuestLanding = pathname === "/" && !user;
  // Phones keep the tab bar everywhere, detail pages included; only the guest landing hides it.
  const showTabBar = !isGuestLanding;

  // The recap story is a full-screen screening: no navbar, footer or tab bar.
  if (pathname.startsWith("/recap/")) {
    return (
      <>
        <HeadContent />
        <main key={locale} className="app-shell relative z-10 min-h-screen">
          <Outlet />
        </main>
        <Toaster />
        {import.meta.env.DEV ? <TanStackRouterDevtools position="bottom-right" /> : null}
      </>
    );
  }

  return (
    <>
      <HeadContent />
      <EasterEggProvider>
        <GlobalSearchDialogProvider>
          <div className="app-shell relative z-10 flex min-h-screen flex-col">
            <AppNavbar />
            <main className={cn("min-w-0 flex-1 pb-10", showTabBar && "pb-24 md:pb-10")}>
              <div key={locale} className="animate-route-enter motion-reduce:animate-none">
                <Outlet />
              </div>
            </main>
            <AppFooter />
            {showTabBar ? <MobileTabBar username={user?.username ?? null} /> : null}
          </div>
        </GlobalSearchDialogProvider>
        <Toaster />
      </EasterEggProvider>
      {import.meta.env.DEV ? <TanStackRouterDevtools position="bottom-right" /> : null}
    </>
  );
};

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { title: translate("common.meta.title") },
      {
        name: "description",
        content: translate("common.meta.description"),
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Interis" },
      { property: "og:title", content: translate("common.meta.title") },
      {
        property: "og:description",
        content: translate("common.meta.description"),
      },
      { property: "og:image", content: "/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RootLayout,
  notFoundComponent: NotFoundPage,
  errorComponent: (props) => (
    <RouteErrorBoundary {...props} titleKey="common.routeError.titles.shell" />
  ),
});
