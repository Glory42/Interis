import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { ListCard } from "@/features/lists/components/ListCard";
import { ListDetailRow } from "@/features/lists/components/ListDetailItems";
import { ListEntryNoteField } from "@/features/lists/components/ListEntryNoteField";
import { ListDetailActionsMenu } from "@/features/lists/components/ListDetailActionsMenu";
import { ListInviteBanner } from "@/features/lists/components/ListInviteBanner";
import { QueryClient } from "@tanstack/react-query";
import { ListCollaboratorsRow } from "@/features/lists/components/ListCollaboratorsRow";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { authKeys } from "@/features/auth/hooks/useAuth";
import type { ListCollaborator, ListDetail, ListSummary } from "@/features/lists/api";

const summary: ListSummary = {
  id: "list-1",
  userId: "owner-id",
  title: "Kış Filmleri",
  description: "Karanlıkta izlenecekler",
  isRanked: true,
  isPublic: true,
  derivedType: "movie",
  itemCount: 12,
  role: "collaborator",
  ownerUsername: "owner",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  coverImages: [],
};

const item: ListDetail["items"][number] = {
  id: "entry-1",
  position: 2,
  itemType: "movie",
  note: "Kullanıcı notu",
  addedBy: { userId: "viewer-id", username: "viewer" },
  tmdbId: 550,
  title: null,
  posterPath: null,
  releaseYear: 1999,
  ownerRating: null,
  credit: null,
};

const collaborator: ListCollaborator = {
  userId: "viewer-id",
  username: "viewer",
  displayUsername: null,
  avatarUrl: null,
  status: "accepted",
};

describe("list UI components in Turkish", () => {
  it("localizes the list card kind, visibility, shared/ranked tags and counts", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<ListCard list={summary} username="viewer" index={0} showVisibility />);

    expect(await screen.findByText("Kış Filmleri")).toBeInTheDocument();
    expect(screen.getByText("Karanlıkta izlenecekler")).toBeInTheDocument();
    expect(screen.getAllByText("Herkese açık").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Paylaşılan").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Sıralı").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Film").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Kış Filmleri/ })).toHaveTextContent("12 başlık");
    expect(screen.getAllByText(/güncellendi/).length).toBeGreaterThan(0);
  });

  it("localizes the detail row missing-title/rank/added-by copy and leaves user notes alone", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <ul>
        <ListDetailRow item={item} rank={2} ownerId="owner-id" />
      </ul>,
    );

    expect(await screen.findByRole("listitem", { name: "Başlık artık mevcut değil" })).toBeInTheDocument();
    expect(screen.getByLabelText("Sıra 2")).toHaveTextContent("02");
    expect(screen.getByText("“Kullanıcı notu”")).toBeInTheDocument();
    expect(screen.getByText("viewer ekledi")).toBeInTheDocument();
  });

  it("localizes the per-title note field labels and placeholder", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <ListEntryNoteField id="note-1" value="Not" title="Rififi" onChange={() => {}} />,
    );

    expect(await screen.findByLabelText("Rififi için açıklama")).toHaveValue("Not");
    expect(screen.getByPlaceholderText("Bu başlığa bir açıklama ekle…")).toBeInTheDocument();
    expect(screen.getByText("Açıklama")).toBeInTheDocument();
    expect(screen.getByText("(isteğe bağlı)")).toBeInTheDocument();
  });

  it("localizes list action menu items", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    renderWithProviders(
      <ListDetailActionsMenu
        role="owner"
        onEdit={vi.fn()}
        onManageCollaborators={vi.fn()}
        onDelete={vi.fn()}
        onLeave={vi.fn()}
        onReport={vi.fn()}
      />,
    );

    await user.click(await screen.findByRole("button", { name: "Liste işlemleri" }));
    expect(screen.getByRole("menuitem", { name: "Düzenle" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "İşbirlikçileri yönet" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Sil" })).toBeInTheDocument();
  });

  it("localizes the invite banner and accept/decline flow", async () => {
    setActiveLocale("tr", { persist: false });
    let accepted = false;
    server.use(
      http.post("*/api/lists/list-1/collaborators/accept", () => {
        accepted = true;
        return HttpResponse.json({ success: true });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(
      <ListInviteBanner listId="list-1" ownerUsername="owner" />,
      {
        queryClient: (() => {
          const client = new QueryClient({
            defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
          });
          client.setQueryData(authKeys.me, { id: "viewer-id", username: "viewer" });
          return client;
        })(),
      },
    );

    expect(await screen.findByRole("region", { name: "Liste daveti" })).toBeInTheDocument();
    expect(screen.getByText("owner seni bu listeyi birlikte düzenlemeye davet etti.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reddet" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Kabul et" }));
    await screen.findByRole("button", { name: "Kabul et" });
    expect(accepted).toBe(true);
  });

  it("localizes collaborator row manage labels", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <ListCollaboratorsRow collaborators={[collaborator]} canManage onManage={vi.fn()} />,
    );

    expect(await screen.findByText("Birlikte")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "İşbirlikçiler" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "İşbirlikçileri yönet" })).toBeInTheDocument();
  });
});
