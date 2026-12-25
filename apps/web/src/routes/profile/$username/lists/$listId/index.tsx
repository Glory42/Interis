import { createFileRoute } from "@tanstack/react-router";
import { getListDetail } from "@/features/lists/api";
import { listKeys } from "@/features/lists/hooks/useLists";
import { ProfileListDetailPage } from "@/features/profile/pages/ProfileListDetailPage";
import { listShareParts } from "@interis/core";
import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";
import { shareCardUrl, shareHeadMeta } from "@/lib/share-meta";

export const Route = createFileRoute("/profile/$username/lists/$listId/")({
  // Only feeds head(); a missing or private List is left for the page to report.
  loader: ({ context, params }) =>
    context.queryClient
      .ensureQueryData({
        queryKey: listKeys.detail(params.listId),
        queryFn: ({ signal }) => getListDetail(params.listId, { signal }),
      })
      .catch(() => null),
  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    const owner = loaderData.ownerUsername ?? params.username;
    const parts = listShareParts({
      title: loaderData.title,
      ownerName: owner,
      description: loaderData.description,
      entryCount: loaderData.itemCount,
    });
    const description =
      parts.excerpt ??
      translate(
        parts.entryCount === 1
          ? "profile.listShare.descriptionOne"
          : "profile.listShare.descriptionMany",
        { formatted: formatNumber(parts.entryCount), name: owner },
      );
    const text = {
      title: translate("profile.listShare.title", {
        title: parts.title,
        owner,
      }),
      description,
    };
    return { meta: shareHeadMeta(text, { image: shareCardUrl("list", loaderData.id, loaderData.updatedAt), ogType: "website" }) };
  },
  component: ProfileListDetailRoute,
});

function ProfileListDetailRoute() {
  const { username, listId } = Route.useParams();

  return <ProfileListDetailPage username={username} listId={listId} />;
}
