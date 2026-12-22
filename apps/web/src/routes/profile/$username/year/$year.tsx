import { createFileRoute } from "@tanstack/react-router";
import { getYearReview } from "@/features/year-review/api";
import { yearReviewKeys } from "@/features/year-review/hooks/useYearReview";
import { YearReviewPage } from "@/features/year-review/pages/YearReviewPage";
import { parseYearReviewYearParam, recapShareText } from "@interis/core";
import { shareCardUrl, shareHeadMeta } from "@/lib/share-meta";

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
      meta: shareHeadMeta(recapShareText(loaderData), {
        image: shareCardUrl("recap", `${loaderData.user.username}/${params.year}`),
        ogType: "website",
      }),
    };
  },
  component: YearReviewRoute,
});

function YearReviewRoute() {
  const params = Route.useParams();
  const year = parseYearReviewYearParam(params.year);
  if (year === null) {
    return <p className="body-s text-muted-foreground">This year in review isn't available.</p>;
  }
  return <YearReviewPage key={year} username={params.username} year={year} />;
}
