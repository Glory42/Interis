import { createFileRoute } from "@tanstack/react-router";
import { FilmArchivePage } from "@/features/films/components/FilmArchivePage";
import { translate } from "@/features/locale/i18n";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/movies/")({
  head: () => ({
    meta: [
      { title: translate("films.head.title") },
      { name: "description", content: translate("films.head.description") },
    ],
  }),
  component: FilmsPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.movieArchive" />,
});

function FilmsPage() {
  return <FilmArchivePage />;
}
