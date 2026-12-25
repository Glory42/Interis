import { useState } from "react";
import { useTranslation } from "react-i18next";
import { usePersonCredits, usePersonDetail } from "@/features/people/hooks/usePeople";
import type { PersonRouteRole } from "@/features/people/shared";
import { PersonFilmography } from "./person-detail/PersonFilmography";
import { PersonHero } from "./person-detail/PersonHero";
import { PersonKnownFor } from "./person-detail/PersonKnownFor";
import { type CreditMediaTab, type CreditOrder, type CreditRoleTab } from "./person-detail/types";
import { DocumentSkeleton, PosterGridSkeleton } from "@/components/ui/PageSkeletons";

type PersonDetailPageProps = {
  role: PersonRouteRole;
  slug: string;
};

export const PersonDetailPage = ({ role, slug }: PersonDetailPageProps) => {
  const { t } = useTranslation();
  const isValidSlug = slug.trim().length > 0;

  const [mediaTab, setMediaTab] = useState<CreditMediaTab>("combined");
  const [roleTab, setRoleTab] = useState<CreditRoleTab>(
    role === "director" ? "crew" : "cast",
  );
  const [order, setOrder] = useState<CreditOrder>("recent");

  const detailQuery = usePersonDetail(role, slug, isValidSlug);
  const creditsQuery = usePersonCredits(
    role,
    slug,
    { media: mediaTab, type: roleTab, order },
    isValidSlug,
  );

  if (!isValidSlug) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <p className="body-s text-muted-foreground">{t("people.page.invalidSlug")}</p>
      </main>
    );
  }

  if (detailQuery.isPending) {
    return (
      <DocumentSkeleton label={t("people.page.loading")}>
        <PosterGridSkeleton count={12} />
      </DocumentSkeleton>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <p className="body-s text-muted-foreground">{t("people.page.loadError")}</p>
      </main>
    );
  }

  const detail = detailQuery.data;
  const counts = detail.credits.counts;


  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-6">
      <PersonHero role={role} detail={detail} />
      <PersonKnownFor credits={detail.knownFor} />

      <section aria-label={t("people.page.filmographyAria")}>
        <h2 className="display-3 mb-3 text-foreground">{t("people.page.filmographyTitle")}</h2>
        <PersonFilmography
          counts={counts}
          mediaTab={mediaTab}
          roleTab={roleTab}
          order={order}
          onMediaTabChange={setMediaTab}
          onRoleTabChange={setRoleTab}
          onOrderChange={setOrder}
          credits={creditsQuery.data ?? []}
          isLoading={creditsQuery.isPending}
          hasMore={creditsQuery.hasNextPage}
          isLoadingMore={creditsQuery.isFetchingNextPage}
          onLoadMore={() => void creditsQuery.fetchNextPage()}
        />
      </section>
    </main>
  );
};
