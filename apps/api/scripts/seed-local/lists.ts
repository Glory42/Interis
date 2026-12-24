import {
  listCollaborators,
  listEntries,
  listLikes,
  lists,
} from "../../src/infrastructure/database/entities";
import { atDaysAgo, getFilm, getSeries, getUser, notify, recordActivity, stableUuid } from "./context";
import type { SeedContext } from "./types";
import { LISTS, type SeedListSpec } from "./lists-content-data";

const derivedTypeOf = (spec: SeedListSpec): string | null => {
  const types = new Set(
    spec.entries.map((entry) => ("film" in entry ? "movie" : "serial")),
  );
  if (types.size === 0) return null;
  return types.size > 1 ? "mixed" : ([...types][0] ?? null);
};

const insertEntries = async (
  ctx: SeedContext,
  spec: SeedListSpec,
  listId: string,
  ownerId: string,
  createdAt: Date,
): Promise<void> => {
  const rows = spec.entries.map((entry, index) => {
    const addedBy = entry.addedBy ? getUser(ctx, entry.addedBy).id : ownerId;
    if ("film" in entry) {
      const film = getFilm(ctx, entry.film);
      return {
        id: stableUuid(`list-entry:${spec.slug}:${index}`),
        listId,
        movieId: film.id,
        tvSeriesId: null,
        itemType: "movie",
        position: index + 1,
        note: entry.note ?? null,
        addedByUserId: addedBy,
        createdAt,
      };
    }
    const series = getSeries(ctx, entry.series);
    return {
      id: stableUuid(`list-entry:${spec.slug}:${index}`),
      listId,
      movieId: null,
      tvSeriesId: series.id,
      itemType: "serial",
      position: index + 1,
      note: entry.note ?? null,
      addedByUserId: addedBy,
      createdAt,
    };
  });
  if (rows.length > 0) {
    await ctx.db.insert(listEntries).values(rows);
  }
};

const insertLikes = async (
  ctx: SeedContext,
  spec: SeedListSpec,
  listId: string,
): Promise<void> => {
  if (spec.likes.length === 0) return;
  await ctx.db.insert(listLikes).values(
    spec.likes.map((userKey, index) => ({
      userId: getUser(ctx, userKey).id,
      listId,
      createdAt: atDaysAgo(ctx.now, Math.max(0, spec.updatedAtDaysAgo - 2), 10 + index * 3),
    })),
  );
};

const insertCollaborators = async (
  ctx: SeedContext,
  spec: SeedListSpec,
  listId: string,
  ownerKey: SeedListSpec["owner"],
): Promise<void> => {
  const owner = getUser(ctx, ownerKey);
  for (const collaborator of spec.collaborators ?? []) {
    const invitee = getUser(ctx, collaborator.user);
    const changedAt = atDaysAgo(ctx.now, collaborator.daysAgo, 12);
    await ctx.db.insert(listCollaborators).values({
      id: stableUuid(`list-collab:${spec.slug}:${collaborator.user}`),
      listId,
      userId: invitee.id,
      invitedByUserId: owner.id,
      status: collaborator.status,
      createdAt: changedAt,
      updatedAt: changedAt,
    });

    if (collaborator.status === "accepted") {
      await notify(ctx, {
        recipientKey: ownerKey,
        actorKey: collaborator.user,
        type: "list_invite_accepted",
        entityId: listId,
        metadata: { listTitle: spec.title },
        createdAt: atDaysAgo(ctx.now, collaborator.daysAgo, 4),
      });
    } else {
      await notify(ctx, {
        recipientKey: collaborator.user,
        actorKey: ownerKey,
        type: "list_invite",
        entityId: listId,
        metadata: { listTitle: spec.title },
        createdAt: atDaysAgo(ctx.now, collaborator.daysAgo, 8),
      });
    }
  }
};

export const seedLists = async (ctx: SeedContext): Promise<void> => {
  for (const spec of LISTS) {
    const owner = getUser(ctx, spec.owner);
    const listId = stableUuid(`list:${spec.slug}`);
    const createdAt = atDaysAgo(ctx.now, spec.createdAtDaysAgo, 6);
    const updatedAt = atDaysAgo(ctx.now, spec.updatedAtDaysAgo, 6);

    await ctx.db.insert(lists).values({
      id: listId,
      userId: owner.id,
      title: spec.title,
      description: spec.description,
      isRanked: spec.isRanked,
      isPublic: spec.isPublic,
      derivedType: derivedTypeOf(spec),
      createdAt,
      updatedAt,
    });

    await insertEntries(ctx, spec, listId, owner.id, createdAt);
    await insertLikes(ctx, spec, listId);
    await insertCollaborators(ctx, spec, listId, spec.owner);

    await recordActivity(ctx, {
      key: `created-list:${spec.slug}`,
      userKey: spec.owner,
      type: "created_list",
      entityId: listId,
      metadata: { title: spec.title },
      createdAt,
    });
    ctx.refs.lists.push({
      id: listId,
      userKey: spec.owner,
      userId: owner.id,
      title: spec.title,
      createdAt,
    });
  }
};
