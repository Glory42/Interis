import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Heart, LayoutGrid, Rows3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ReportContentDialog } from "@/components/reports/ReportContentDialog";
import { ListDetailPoster, ListDetailRow } from "@/features/lists/components/ListDetailItems";
import { useDeleteList, useLikeList, useListDetail, useUnlikeList } from "@/features/lists/hooks/useLists";
import { useRemoveListCollaborator } from "@/features/lists/hooks/useListCollaborators";
import { ListCollaboratorsRow } from "@/features/lists/components/ListCollaboratorsRow";
import { ListDetailActionsMenu } from "@/features/lists/components/ListDetailActionsMenu";
import { ListInviteBanner } from "@/features/lists/components/ListInviteBanner";
import { ManageCollaboratorsDialog } from "@/features/lists/components/ManageCollaboratorsDialog";
import { cn } from "@/lib/utils";
import { DocumentSkeleton, PosterGridSkeleton } from "@/components/ui/PageSkeletons";
import { LikeMark } from "@/components/ui/LikeMark";

type ProfileListDetailPageProps = {
  username: string;
  listId: string;
};

type ListView = "rows" | "grid";

const VIEW_OPTIONS = [
  { value: "rows", label: "Ranked rows", Icon: Rows3 },
  { value: "grid", label: "Poster grid", Icon: LayoutGrid },
] as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const kindLabel = (derivedType: string | null, count: number) => {
  if (derivedType === "movie") return `${count} ${count === 1 ? "film" : "films"}`;
  if (derivedType === "serial") return `${count} TV ${count === 1 ? "show" : "shows"}`;
  return `${count} ${count === 1 ? "title" : "titles"}`;
};

export const ProfileListDetailPage = ({ username, listId }: ProfileListDetailPageProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const detailQuery = useListDetail(listId);
  const list = detailQuery.data;
  // Shared lists can be reached from a collaborator's profile, so name the real owner.
  const ownerUsername = list?.ownerUsername ?? username;
  const role = list?.viewerRole ?? "none";
  const canEditEntries = role === "owner" || role === "collaborator";
  const deleteMutation = useDeleteList(listId, ownerUsername);
  const leaveMutation = useRemoveListCollaborator(listId, user?.username);
  const likeMutation = useLikeList(listId, user?.username);
  const unlikeMutation = useUnlikeList(listId, user?.username);
  const [view, setView] = useState<ListView>("rows");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isConfirmingLeave, setIsConfirmingLeave] = useState(false);
  const [isManagingCollaborators, setIsManagingCollaborators] = useState(false);
  const [isReporting, setIsReporting] = useState(false);

  if (detailQuery.isPending) {
    return (
      <DocumentSkeleton label="Loading list" withPoster={false} className="max-w-none px-0 py-0">
        <PosterGridSkeleton count={6} />
      </DocumentSkeleton>
    );
  }

  if (detailQuery.isError || !list) {
    return <p className="body-s text-[color:var(--danger)]">This list could not be loaded.</p>;
  }

  const isLiked = list.likedByViewer;
  const isLikePending = likeMutation.isPending || unlikeMutation.isPending;
  const updated = new Date(list.updatedAt);
  const slateLeft = ["List", list.isRanked ? "Ranked" : null, kindLabel(list.derivedType, list.itemCount), list.isPublic ? "Public" : "Private"]
    .filter(Boolean)
    .join(" · ");
  const slateRight = [`By ${ownerUsername}`, Number.isNaN(updated.getTime()) ? null : `Updated ${MONTHS[updated.getMonth()]} ${updated.getDate()}`]
    .filter(Boolean)
    .join(" · ");
  const editLabel = role === "collaborator" ? "Edit entries" : "Edit list";

  const deleteList = async () => {
    await deleteMutation.mutateAsync();
    setIsConfirmingDelete(false);
    void navigate({ to: "/profile/$username/lists", params: { username: ownerUsername } });
  };

  const leaveList = async () => {
    if (!user) return;
    await leaveMutation.mutateAsync(user.id);
    setIsConfirmingLeave(false);
    if (!list.isPublic) {
      void navigate({ to: "/profile/$username/lists", params: { username: user.username } });
    }
  };

  return (
    <div>
      <Link
        to="/profile/$username/lists"
        params={{ username }}
        className="mb-3.5 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-3" />
        Lists
      </Link>

      {role === "invitee" ? <ListInviteBanner listId={list.id} ownerUsername={ownerUsername} /> : null}

      <div className="overflow-hidden rounded-[3px] border border-[color:var(--line)] bg-card/15">
        <div className="slate mono-meta rounded-t-[3px] uppercase">
          <span>{slateLeft}</span>
          <span>{slateRight}</span>
        </div>

        <div className="p-4 pb-3 sm:px-[22px] sm:pt-[22px] sm:pb-4">
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
            <div className="min-w-0">
              <h1 className="user-text font-display text-[clamp(30px,4.4vw,42px)] leading-none font-bold tracking-[-0.015em] text-foreground">
                {list.title}
              </h1>
              {list.description ? (
                <p className="user-text body mt-2.5 max-w-[620px] text-muted-foreground">{list.description}</p>
              ) : null}
              <ListCollaboratorsRow
                collaborators={list.collaborators}
                canManage={role === "owner"}
                onManage={() => setIsManagingCollaborators(true)}
              />
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {canEditEntries ? (
                <Button asChild variant="outline" size="md">
                  <Link
                    to="/profile/$username/lists/$listId/edit"
                    params={{ username: ownerUsername, listId }}
                  >
                    {editLabel}
                  </Link>
                </Button>
              ) : null}

              {user && !canEditEntries ? (
                <Button
                  variant="outline"
                  size="md"
                  aria-label={isLiked ? "Unlike this list" : "Like this list"}
                  aria-pressed={isLiked}
                  disabled={isLikePending}
                  onClick={() => (isLiked ? unlikeMutation.mutate() : likeMutation.mutate())}
                >
                  <Heart aria-hidden className={cn("size-3.5 text-[color:var(--like)]", isLiked && "fill-current")} />
                  {list.likeCount > 0 ? `Like · ${list.likeCount}` : "Like"}
                </Button>
              ) : !user && list.likeCount > 0 ? (
                <span className="mono-meta inline-flex items-center gap-1 text-muted-foreground">
                  <LikeMark />
                  {list.likeCount}
                </span>
              ) : null}

              {user ? (
                <ListDetailActionsMenu
                  role={role}
                  onEdit={() =>
                    void navigate({ to: "/profile/$username/lists/$listId/edit", params: { username: ownerUsername, listId } })
                  }
                  onManageCollaborators={() => setIsManagingCollaborators(true)}
                  onDelete={() => setIsConfirmingDelete(true)}
                  onLeave={() => setIsConfirmingLeave(true)}
                  onReport={() => setIsReporting(true)}
                />
              ) : null}
            </div>
          </div>

          {list.items.length === 0 ? (
            <p className="body-s mt-5 border-t border-[color:var(--line)] pt-4 text-muted-foreground">
              {canEditEntries ? "Edit this list to add films and TV shows." : "This list is empty."}
            </p>
          ) : (
            <>
              <div className="mt-5 flex flex-wrap items-end justify-between gap-2.5 border-b border-[color:var(--line-strong)]">
                <p className="pb-[9px] font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">
                  <b className="font-semibold text-foreground">{kindLabel(list.derivedType, list.itemCount)}</b>
                  {` · ${list.isRanked ? `ranked by ${ownerUsername}` : `by ${ownerUsername}`}`}
                </p>
                <div role="group" aria-label="List view" className="flex gap-4 sm:gap-[18px]">
                  {VIEW_OPTIONS.map(({ value, label, Icon }) => {
                    const isActive = view === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setView(value)}
                        className={cn(
                          "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-[9px] font-mono text-[10px] font-semibold tracking-[0.08em] uppercase transition-colors",
                          isActive
                            ? "border-primary text-foreground"
                            : "border-transparent text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <Icon aria-hidden className={cn("size-3", isActive && "text-primary")} />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {view === "rows" ? (
                <ol className="m-0 list-none p-0">
                  {list.items.map((item, index) => (
                    <ListDetailRow key={item.id} item={item} rank={list.isRanked ? index + 1 : null} ownerId={list.userId} />
                  ))}
                </ol>
              ) : (
                <div className="grid grid-cols-3 gap-x-2.5 gap-y-3.5 pt-4 sm:grid-cols-4 sm:gap-x-3.5 sm:gap-y-4 lg:grid-cols-6">
                  {list.items.map((item, index) => (
                    <ListDetailPoster key={item.id} item={item} rank={list.isRanked ? index + 1 : null} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={isConfirmingDelete}
        context="List · Delete"
        title="Delete this list?"
        description="The list and its notes go for good. The films and TV shows stay in your diary."
        confirmLabel="Delete list"
        cancelLabel="Keep list"
        isDestructive
        isConfirming={deleteMutation.isPending}
        onConfirm={() => void deleteList()}
        onClose={() => setIsConfirmingDelete(false)}
      />
      <ConfirmDialog
        isOpen={isConfirmingLeave}
        context="List · Leave"
        title="Leave this list?"
        description="You'll stop being able to edit it. The titles you added stay on the list."
        confirmLabel="Leave list"
        cancelLabel="Stay"
        isDestructive
        isConfirming={leaveMutation.isPending}
        onConfirm={() => void leaveList()}
        onClose={() => setIsConfirmingLeave(false)}
      />
      <ManageCollaboratorsDialog
        isOpen={isManagingCollaborators}
        onClose={() => setIsManagingCollaborators(false)}
        listId={list.id}
        ownerId={list.userId}
        collaborators={list.collaborators}
      />
      <ReportContentDialog isOpen={isReporting} onClose={() => setIsReporting(false)} targetType="list" targetId={list.id} />
    </div>
  );
};
