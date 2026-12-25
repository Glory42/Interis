import { createFileRoute } from "@tanstack/react-router";
import { authQueryOptions, useAuth } from "@/features/auth/hooks/useAuth";
import { HomePage } from "@/features/feed/pages/HomePage";
import {
  groupedFeedInfiniteQueryOptions,
  trendingFilmsQueryOptions,
} from "@/features/feed/hooks/useFeed";
import { LandingPage } from "@/features/landing/pages/LandingPage";
import { trendingSeriesQueryOptions } from "@/features/tv/hooks/tv/use-series-queries";
import { upNextQueryOptions } from "@/features/tv/hooks/tv/use-up-next";
import { redirectToPendingOnboarding } from "@/lib/router/auth-guards";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    // A failed auth check (transient backend error, dropped connection)
    // must not crash the whole home route - fall back to guest so the
    // page still renders; useAuth's own query reflects the real state.
    const user = await context.queryClient.fetchQuery(authQueryOptions).catch(() => null);
    // A brand-new account starts with onboarding, not an empty feed.
    redirectToPendingOnboarding(user);

    void context.queryClient.prefetchQuery(trendingFilmsQueryOptions());
    void context.queryClient.prefetchQuery(trendingSeriesQueryOptions());

    if (!user) {
      return;
    }

    void context.queryClient.prefetchInfiniteQuery(groupedFeedInfiniteQueryOptions());
    void context.queryClient.prefetchQuery(upNextQueryOptions());
  },
  component: HomeRoute,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.home" />,
});

function HomeRoute() {
  const { user } = useAuth();

  return user ? <HomePage /> : <LandingPage />;
}
