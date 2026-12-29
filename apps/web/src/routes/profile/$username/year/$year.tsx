import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { getInterisWrap } from "@/features/interis-wrap/api";
import { interisWrapKeys } from "@/features/interis-wrap/hooks/useInterisWrap";
import { InterisWrapPage } from "@/features/interis-wrap/pages/InterisWrapPage";
import { parseInterisWrapYearParam } from "@interis/core";
import { localizedRecapShareText } from "@/lib/localized-share-meta";
import { shareCardUrl, shareHeadMeta } from "@/lib/share-meta";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/profile/$username/year/$year")({
  loader: async ({ context, params }) => {
    const year = parseInterisWrapYearParam(params.year);
    if (year === null) return null;
    return context.queryClient
      .fetchQuery({
        queryKey: interisWrapKeys.detail(params.username, year),
        queryFn: ({ signal }) => getInterisWrap(params.username, year, { signal }),
      })
      .catch(() => null);
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    return {
      meta: shareHeadMeta(localizedRecapShareText(loaderData), {
        image: shareCardUrl("recap", `${loaderData.user.username}/${params.year}`),
        ogType: "website",
      }),
    };
  },
  component: InterisWrapRoute,
  errorComponent: (props) => (
    <RouteErrorBoundary {...props} titleKey="interisWrap.routeError.interisWrap" />
  ),
});

function InterisWrapRoute() {
  const { t } = useTranslation();
  const params = Route.useParams();
  const year = parseInterisWrapYearParam(params.year);
  if (year === null) {
    return <p className="body-s text-muted-foreground">{t("interisWrap.page.unavailable")}</p>;
  }
  return <InterisWrapPage key={year} username={params.username} year={year} />;
}
