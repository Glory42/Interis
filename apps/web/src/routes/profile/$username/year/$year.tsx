import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { getYearReview } from "@/features/year-review/api";
import { yearReviewKeys } from "@/features/year-review/hooks/useYearReview";
import { YearReviewPage } from "@/features/year-review/pages/YearReviewPage";
import { parseYearReviewYearParam } from "@interis/core";
import { localizedRecapShareText } from "@/lib/localized-share-meta";
import { shareCardUrl, shareHeadMeta } from "@/lib/share-meta";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/profile/$username/year/$year")({
  loader: async ({ context, params }) => {
    const year = parseYearReviewYearParam(params.year);
    if (year === null) return null;
    return context.queryClient
      .fetchQuery({
        queryKey: yearReviewKeys.detail(params.username, year),
        queryFn: ({ signal }) => getYearReview(params.username, year, { signal }),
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
  component: YearReviewRoute,
  errorComponent: (props) => (
    <RouteErrorBoundary {...props} titleKey="yearReview.routeError.yearReview" />
  ),
});

function YearReviewRoute() {
  const { t } = useTranslation();
  const params = Route.useParams();
  const year = parseYearReviewYearParam(params.year);
  if (year === null) {
    return <p className="body-s text-muted-foreground">{t("yearReview.page.unavailable")}</p>;
  }
  return <YearReviewPage key={year} username={params.username} year={year} />;
}
