import { LoadingRegion, TitleRowsSkeleton } from "@/components/ui/PageSkeletons";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ListCard } from "@/features/lists/components/ListCard";
import { useUserLists } from "@/features/lists/hooks/useLists";
import { ProfileTabEmptyState } from "@/features/profile/components/ProfileTabEmptyState";
import { SentenceSelect, type SentenceOption } from "@/components/ui/SentenceSelect";
import { useIsOwnProfile } from "@/features/profile/hooks/useProfile";
import { formatNumber } from "@/lib/format-locale";
import type { ListSummary } from "@/features/lists/api";

type ListKindFilter = "all" | "movie" | "serial" | "mixed";
type ListVisibilityFilter = "all" | "public" | "private";

const kindMatches = (list: ListSummary, filter: ListKindFilter): boolean => {
  if (filter === "all") return true;
  return list.derivedType === filter;
};

type ProfileListsPageProps = {
  username: string;
};

export const ProfileListsPage = ({ username }: ProfileListsPageProps) => {
  const { t } = useTranslation();
  const isOwnProfile = useIsOwnProfile(username);
  const listsQuery = useUserLists(username);
  const lists = useMemo(() => listsQuery.data ?? [], [listsQuery.data]);
  const visibleLists = useMemo(
    () => (isOwnProfile ? lists : lists.filter((list) => list.isPublic)),
    [lists, isOwnProfile],
  );

  const [kindFilter, setKindFilter] = useState<ListKindFilter>("all");
  const [visibilityFilter, setVisibilityFilter] = useState<ListVisibilityFilter>("all");

  const kindFilterOptions: Array<SentenceOption<ListKindFilter>> = [
    { value: "all", word: t("profile.lists.kindFilters.allWord"), label: t("profile.lists.kindFilters.allLabel") },
    { value: "movie", word: t("profile.lists.kindFilters.movieWord"), label: t("profile.lists.kindFilters.movieLabel") },
    { value: "serial", word: t("profile.lists.kindFilters.serialWord"), label: t("profile.lists.kindFilters.serialLabel") },
    { value: "mixed", word: t("profile.lists.kindFilters.mixedWord"), label: t("profile.lists.kindFilters.mixedLabel") },
  ];
  const visibilityFilterOptions: Array<SentenceOption<ListVisibilityFilter>> = [
    { value: "all", word: t("profile.lists.visibilityFilters.allWord"), label: t("profile.lists.visibilityFilters.allLabel") },
    { value: "public", word: t("profile.lists.visibilityFilters.publicWord"), label: t("profile.lists.visibilityFilters.publicLabel") },
    { value: "private", word: t("profile.lists.visibilityFilters.privateWord"), label: t("profile.lists.visibilityFilters.privateLabel") },
  ];

  const filteredLists = useMemo(
    () =>
      visibleLists.filter((list) => {
        if (!kindMatches(list, kindFilter)) return false;
        if (isOwnProfile && visibilityFilter !== "all") {
          return visibilityFilter === "public" ? list.isPublic : !list.isPublic;
        }
        return true;
      }),
    [visibleLists, isOwnProfile, kindFilter, visibilityFilter],
  );

  const kindPool = visibleLists.filter((list) => {
    if (isOwnProfile && visibilityFilter !== "all") {
      return visibilityFilter === "public" ? list.isPublic : !list.isPublic;
    }
    return true;
  });
  const kindOptions = kindFilterOptions.map((option) => ({
    ...option,
    hint: formatNumber(
      option.value === "all"
        ? kindPool.length
        : kindPool.filter((list) => list.derivedType === option.value).length,
    ),
  }));

  const visibilityPool = visibleLists.filter((list) => kindMatches(list, kindFilter));
  const visibilityOptions = visibilityFilterOptions.map((option) => ({
    ...option,
    hint: formatNumber(
      option.value === "all"
        ? visibilityPool.length
        : visibilityPool.filter((list) =>
            option.value === "public" ? list.isPublic : !list.isPublic,
          ).length,
    ),
  }));

  const hasActiveFilters = kindFilter !== "all" || (isOwnProfile && visibilityFilter !== "all");
  const emptyFilterKey =
    kindFilter === "all"
      ? "profile.lists.emptyNouns.all"
      : kindFilter === "movie"
        ? "profile.lists.emptyNouns.movie"
        : kindFilter === "serial"
          ? "profile.lists.emptyNouns.serial"
          : "profile.lists.emptyNouns.mixed";
  const emptyFilterText = t(emptyFilterKey);
  const emptyVisibilityText =
    isOwnProfile && visibilityFilter !== "all"
      ? t(visibilityFilter === "public" ? "profile.lists.emptyVisibility.public" : "profile.lists.emptyVisibility.private")
      : null;

  return (
    <div>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        {!listsQuery.isPending ? (
          <p className="body-s min-w-0 flex-1 basis-60 text-muted-foreground">
            {filteredLists.length === 1
              ? t("profile.lists.showingOne", { formatted: formatNumber(filteredLists.length) })
              : t("profile.lists.showingMany", { formatted: formatNumber(filteredLists.length) })}
            {visibleLists.length > 0 ? (
              <>
                {" · "}
                <SentenceSelect
                  value={kindFilter}
                  options={kindOptions}
                  onChange={setKindFilter}
                  ariaLabel={t("profile.lists.filterKindAria")}
                />
                {isOwnProfile ? (
                  <>
                    {" · "}
                    <SentenceSelect
                      value={visibilityFilter}
                      options={visibilityOptions}
                      onChange={setVisibilityFilter}
                      ariaLabel={t("profile.lists.filterVisibilityAria")}
                    />
                  </>
                ) : null}
              </>
            ) : null}
            {"."}
          </p>
        ) : (
          <span className="flex-1" />
        )}

        {isOwnProfile ? (
          <Button asChild variant="primary" size="md">
            <Link to="/profile/$username/lists/new" params={{ username }}>
              <Plus aria-hidden className="size-3.5" />
              {t("profile.lists.newList")}
            </Link>
          </Button>
        ) : null}
      </div>

      {listsQuery.isPending ? (
        <LoadingRegion label={t("profile.lists.loading")}>
          <TitleRowsSkeleton count={3} />
        </LoadingRegion>
      ) : listsQuery.isError ? (
        <div className="rounded-[3px] border border-[color:var(--line-strong)] px-4 py-3 font-mono text-[11px] text-[color:var(--danger)]">
          {t("profile.lists.loadError")}
        </div>
      ) : visibleLists.length === 0 ? (
        <ProfileTabEmptyState
          isOwner={isOwnProfile}
          visitorText={t("profile.lists.emptyVisitor")}
          ownerText={t("profile.lists.emptyOwner")}
        />
      ) : (
        <div className="border-t border-[color:var(--line-strong)]">
          {filteredLists.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--line)] px-1 py-5 text-[13px] text-muted-foreground">
              <span>
                {emptyVisibilityText
                  ? t("profile.lists.noListsMarked", {
                      filter: emptyFilterText,
                      visibility: emptyVisibilityText,
                    })
                  : t("profile.lists.noLists", { filter: emptyFilterText })}
              </span>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setKindFilter("all");
                    setVisibilityFilter("all");
                  }}
                  className="border-b border-dashed border-primary/60 pb-0.5 font-mono text-[10px] font-semibold tracking-[0.1em] text-primary uppercase transition-colors hover:text-foreground"
                >
                  {t("profile.lists.resetFilters")}
                </button>
              ) : null}
            </div>
          ) : (
            <>
              <div
                aria-hidden="true"
                className="hidden grid-cols-[30px_88px_minmax(0,1fr)_58px_116px_78px_24px] items-center gap-x-3.5 border-b border-[color:var(--line)] px-1.5 py-2 font-mono text-[8.5px] font-semibold tracking-[0.14em] text-[color:var(--faint)] uppercase lg:grid"
              >
                <span>#</span>
                <span>{t("profile.lists.table.covers")}</span>
                <span>{t("profile.lists.table.list")}</span>
                <span className="text-right">{t("profile.lists.table.items")}</span>
                <span>{t("profile.lists.table.updated")}</span>
                <span>{t("profile.lists.table.kind")}</span>
                <span />
              </div>
              {filteredLists.map((list, index) => (
                <ListCard
                  key={list.id}
                  list={list}
                  username={username}
                  index={index}
                  showVisibility={isOwnProfile}
                />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};
