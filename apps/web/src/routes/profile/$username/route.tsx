import { Outlet, createFileRoute, useMatchRoute } from "@tanstack/react-router";
import { getUserProfile } from "@/features/profile/api";
import type { ProfileTab } from "@/features/profile/components/ProfileTabs";
import { ProfileLayout } from "@/features/profile/layout/ProfileLayout";
import { profileKeys } from "@/features/profile/hooks/useProfile";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";
import { displayNameOf, profileShareParts } from "@interis/core";
import { translate } from "@/features/locale/i18n";
import { shareCardUrl, shareHeadMeta } from "@/lib/share-meta";

export const Route = createFileRoute("/profile/$username")({
  loader: async ({ context, params }) => {
    return context.queryClient.fetchQuery({
      queryKey: profileKeys.detail(params.username),
      queryFn: ({ signal }) => getUserProfile(params.username, { signal }),
    });
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {};
    }

    const displayName = displayNameOf(loaderData);
    const parts = profileShareParts({
      username: loaderData.username,
      displayName,
      bio: loaderData.bio ?? null,
    });
    const text = {
      title: parts.title,
      description:
        parts.bioExcerpt ??
        translate("profile.head.journalDescription", { name: displayName }),
    };

    return {
      meta: shareHeadMeta(text, { image: shareCardUrl("profile", loaderData.username), ogType: "profile" }),
    };
  },
  component: ProfileRouteLayout,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.profile" />,
});

function ProfileRouteLayout() {
  const { username } = Route.useParams();
  const matchRoute = useMatchRoute();
  const routeParams = { username };

  const activeTab: ProfileTab = (() => {
    if (matchRoute({ to: "/profile/$username/diary", params: routeParams, fuzzy: true })) {
      return "diary";
    }

    if (matchRoute({ to: "/profile/$username/watching", params: routeParams, fuzzy: true })) {
      return "watching";
    }

    if (matchRoute({ to: "/profile/$username/watchlist", params: routeParams, fuzzy: true })) {
      return "watchlist";
    }

    if (matchRoute({ to: "/profile/$username/liked", params: routeParams, fuzzy: true })) {
      return "liked";
    }

    if (matchRoute({ to: "/profile/$username/reviews", params: routeParams, fuzzy: true })) {
      return "reviews";
    }

    if (matchRoute({ to: "/profile/$username/lists", params: routeParams, fuzzy: true })) {
      return "lists";
    }

    if (
      matchRoute({ to: "/profile/$username/stats", params: routeParams, fuzzy: true }) ||
      matchRoute({ to: "/profile/$username/year/$year", fuzzy: true })
    ) {
      return "stats";
    }

    return "overview";
  })();

  return (
    <ProfileLayout username={username} activeTab={activeTab}>
      <Outlet />
    </ProfileLayout>
  );
}
