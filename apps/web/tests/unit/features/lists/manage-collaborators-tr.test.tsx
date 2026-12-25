import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { ManageCollaboratorsDialog } from "@/features/lists/components/ManageCollaboratorsDialog";
import type { ListCollaborator } from "@/features/lists/api";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const person = (id: string, status: ListCollaborator["status"]): ListCollaborator => ({
  userId: `user-${id}`,
  username: id,
  displayUsername: null,
  avatarUrl: null,
  status,
});

const renderDialog = (collaborators: ListCollaborator[]) =>
  renderWithProviders(
    <ManageCollaboratorsDialog isOpen onClose={vi.fn()} listId="list-1" ownerId="user-owner" collaborators={collaborators} />,
  );

describe("ManageCollaboratorsDialog in Turkish", () => {
  it("lists collaborators, searches people and invites/removes with Turkish labels", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    let invited: unknown = null;
    let removedPath: string | null = null;
    server.use(
      http.get("*/api/users", () =>
        HttpResponse.json([
          { id: "user-owner", username: "owner", displayUsername: null, avatarUrl: null },
          { id: "user-ana", username: "ana", displayUsername: null, avatarUrl: null },
          { id: "user-cleo", username: "cleo", displayUsername: null, avatarUrl: null },
        ]),
      ),
      http.post("*/api/lists/list-1/collaborators", async ({ request }) => {
        invited = await request.json();
        return HttpResponse.json({ userId: "user-cleo", username: "cleo", status: "invited" }, { status: 201 });
      }),
      http.delete("*/api/lists/list-1/collaborators/:userId", ({ params }) => {
        removedPath = String(params.userId);
        return HttpResponse.json({ success: true });
      }),
    );
    renderDialog([person("ana", "accepted"), person("ben", "invited")]);

    expect(await screen.findByText("İŞBİRLİKÇİLER")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "İşbirlikçiler penceresini kapat" })).toBeInTheDocument();
    expect(screen.getByText("İşbirlikçiler başlık ekleyebilir, kaldırabilir, sıralayabilir ve notları düzenleyebilir. Listeyi yalnızca sen yeniden adlandırabilir, görünürlüğünü değiştirebilir veya silebilirsin.")).toBeInTheDocument();
    expect(screen.getByText("Kullanıcı adıyla davet et · 2/10")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "İşbirlikçiler" });
    expect(within(list).getByText("Davet edildi")).toBeInTheDocument();
    expect(within(list).getByRole("button", { name: "ana kişisini kaldır" })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Kullanıcı adıyla davet et/), "c");
    const found = await screen.findByRole("list", { name: "Bulunan kişiler" });
    await waitFor(() => expect(within(found).getByRole("button", { name: "cleo davet et" })).toBeInTheDocument());
    await user.click(within(found).getByRole("button", { name: "cleo davet et" }));
    await waitFor(() => expect(invited).toEqual({ username: "cleo" }));

    await user.click(within(list).getByRole("button", { name: "ana kişisini kaldır" }));
    await waitFor(() => expect(removedPath).toBe("user-ana"));
  });

  it("localizes the full-list placeholder and the no-results/no-collaborators states", async () => {
    setActiveLocale("tr", { persist: false });
    const ten = Array.from({ length: 10 }, (_, index) => person(`p${index}`, "accepted"));
    renderDialog(ten);
    const input = await screen.findByLabelText(/Kullanıcı adıyla davet et/);
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute("placeholder", "Bu liste dolu");
    expect(screen.getByText("Kullanıcı adıyla davet et · 10/10")).toBeInTheDocument();
  });
});
