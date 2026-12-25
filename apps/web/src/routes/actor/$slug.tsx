import { createFileRoute, redirect } from "@tanstack/react-router";
import { getPersonDetailBySlug } from "@/features/people/api";
import { PersonDetailPage } from "@/features/people/components/PersonDetailPage";
import { peopleKeys } from "@/features/people/hooks/usePeople";
import { getPersonShareImageUrl } from "@/features/media/tmdb-images";
import { parseSlugParam } from "@/lib/router/params";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";
import { localizedPersonShareText } from "@/lib/localized-share-meta";
import { shareHeadMeta } from "@/lib/share-meta";

export const Route = createFileRoute("/actor/$slug")({
  beforeLoad: ({ params }) => {
    if (parseSlugParam(params.slug) !== null) {
      return;
    }

    throw redirect({ to: "/" });
  },
  loader: async ({ context, params }) => {
    const slug = parseSlugParam(params.slug);
    if (!slug) {
      return;
    }

    const detail = await context.queryClient.ensureQueryData({
      queryKey: peopleKeys.detail("actor", slug),
      queryFn: ({ signal }) => getPersonDetailBySlug("actor", slug, { signal }),
    });

    if (detail.person.slug !== slug) {
      throw redirect({
        to: "/actor/$slug",
        params: { slug: detail.person.slug },
      });
    }

    return detail;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { person } = loaderData;
    return {
      meta: shareHeadMeta(localizedPersonShareText({ name: person.name, role: "actor" }), {
        image: getPersonShareImageUrl(person.profilePath),
        ogType: "profile",
      }),
    };
  },
  component: ActorDetailRoute,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="people.routeError.actor" />,
});

function ActorDetailRoute() {
  const { slug: slugParam } = Route.useParams();
  const slug = parseSlugParam(slugParam) ?? "";

  return <PersonDetailPage role="actor" slug={slug} />;
}
