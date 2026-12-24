import { LoadingRegion, TitleRowsSkeleton } from "@/components/ui/PageSkeletons";
import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ListCard } from "@/features/lists/components/ListCard";
import { useUserLists } from "@/features/lists/hooks/useLists";
import { ProfileTabEmptyState } from "@/features/profile/components/ProfileTabEmptyState";
import { SentenceSelect, type SentenceOption } from "@/components/ui/SentenceSelect";
import { useIsOwnProfile } from "@/features/profile/hooks/useProfile";
import type { ListSummary } from "@/features/lists/api";

type ListKindFilter = "all" | "movie" | "serial" | "mixed";
type ListVisibilityFilter = "all" | "public" | "private";

const kindFilterOptions: Array<SentenceOption<ListKindFilter>> = [
  { value: "all", word: "every kind", label: "Every kind" },
  { value: "movie", word: "film lists", label: "Film lists" },
  { value: "serial", word: "TV lists", label: "TV lists" },
  { value: "mixed", word: "mixed lists", label: "Mixed lists" },
];

const visibilityFilterOptions: Array<SentenceOption<ListVisibilityFilter>> = [
  { value: "all", word: "any visibility", label: "Any visibility" },
  { value: "public", word: "public only", label: "Public only" },
  { value: "private", word: "private only", label: "Private only" },
];

const kindMatches = (list: ListSummary, filter: ListKindFilter): boolean => {
  if (filter === "all") return true;
  return list.derivedType === filter;
};

type ProfileListsPageProps = {
  username: string;
};

export const ProfileListsPage = ({ username }: ProfileListsPageProps) => {
  const isOwnProfile = useIsOwnProfile(username);
  const listsQuery = useUserLists(username);
  const lists = useMemo(() => listsQuery.data ?? [], [listsQuery.data]);
  const visibleLists = useMemo(
    () => (isOwnProfile ? lists : lists.filter((list) => list.isPublic)),
    [lists, isOwnProfile],
  );

  const [kindFilter, setKindFilter] = useState<ListKindFilter>("all");
  const [visibilityFilter, setVisibilityFilter] = useState<ListVisibilityFilter>("all");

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

  const kindOptions = useMemo(() => {
    const pool = visibleLists.filter((list) => {
      if (isOwnProfile && visibilityFilter !== "all") {
        return visibilityFilter === "public" ? list.isPublic : !list.isPublic;
      }
      return true;
    });
    return kindFilterOptions.map((option) => ({
      ...option,
      hint: String(
        option.value === "all"
          ? pool.length
          : pool.filter((list) => list.derivedType === option.value).length,
      ),
    }));
  }, [visibleLists, isOwnProfile, visibilityFilter]);

  const visibilityOptions = useMemo(() => {
    const pool = visibleLists.filter((list) => kindMatches(list, kindFilter));
    return visibilityFilterOptions.map((option) => ({
      ...option,
      hint: String(
        option.value === "all"
          ? pool.length
          : pool.filter((list) =>
              option.value === "public" ? list.isPublic : !list.isPublic,
            ).length,
      ),
    }));
  }, [visibleLists, kindFilter]);

  const hasActiveFilters = kindFilter !== "all" || (isOwnProfile && visibilityFilter !== "all");
  const emptyFilterText =
    kindFilter === "all"
      ? "lists"
      : kindFilter === "movie"
        ? "film lists"
        : kindFilter === "serial"
          ? "TV lists"
          : "mixed lists";
  const emptyVisibilityText =
    isOwnProfile && visibilityFilter !== "all" ? ` marked ${visibilityFilter}` : "";

  return (
    <div>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        {!listsQuery.isPending ? (
          <p className="body-s min-w-0 flex-1 basis-60 text-muted-foreground">
            {`Showing ${filteredLists.length.toLocaleString("en-US")} ${filteredLists.length === 1 ? "list" : "lists"}`}
            {visibleLists.length > 0 ? (
              <>
                {" · "}
                <SentenceSelect
                  value={kindFilter}
                  options={kindOptions}
                  onChange={setKindFilter}
                  ariaLabel="Filter lists by kind"
                />
                {isOwnProfile ? (
                  <>
                    {" · "}
                    <SentenceSelect
                      value={visibilityFilter}
                      options={visibilityOptions}
                      onChange={setVisibilityFilter}
                      ariaLabel="Filter lists by visibility"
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
              New list
            </Link>
          </Button>
        ) : null}
      </div>

      {listsQuery.isPending ? (
        <LoadingRegion label="Loading lists">
          <TitleRowsSkeleton count={3} />
        </LoadingRegion>
      ) : listsQuery.isError ? (
        <div className="rounded-[3px] border border-[color:var(--line-strong)] px-4 py-3 font-mono text-[11px] text-[color:var(--danger)]">
          Could not load lists.
        </div>
      ) : visibleLists.length === 0 ? (
        <ProfileTabEmptyState
          isOwner={isOwnProfile}
          visitorText="No public lists."
          ownerText="Start one from any film or TV page, or with New list above."
        />
      ) : (
        <div className="border-t border-[color:var(--line-strong)]">
          {filteredLists.length === 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--line)] px-1 py-5 text-[13px] text-muted-foreground">
              <span>{`No ${emptyFilterText}${emptyVisibilityText} yet.`}</span>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setKindFilter("all");
                    setVisibilityFilter("all");
                  }}
                  className="border-b border-dashed border-primary/60 pb-0.5 font-mono text-[10px] font-semibold tracking-[0.1em] text-primary uppercase transition-colors hover:text-foreground"
                >
                  Reset filters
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
                <span>Covers</span>
                <span>List</span>
                <span className="text-right">Items</span>
                <span>Updated</span>
                <span>Kind</span>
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
