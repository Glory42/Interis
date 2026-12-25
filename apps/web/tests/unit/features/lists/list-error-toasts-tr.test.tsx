import { afterEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { useLikeList, useUpdateList } from "@/features/lists/hooks/useLists";
import { useInviteListCollaborator } from "@/features/lists/hooks/useListCollaborators";
import { showMutationErrorToast } from "@/lib/mutation-error-toast";
import { clearToasts } from "@/lib/toast";
import { Toaster } from "@/components/ui/Toaster";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const createClient = () =>
  new QueryClient({
    mutationCache: new MutationCache({ onError: showMutationErrorToast }),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

const ListLikeButton = () => {
  const mutation = useLikeList("list-1");
  return <button type="button" onClick={() => mutation.mutate()}>Like list</button>;
};

const ListUpdateButton = () => {
  const mutation = useUpdateList("list-1", "owner");
  return <button type="button" onClick={() => mutation.mutate({ title: "New title" })}>Update list</button>;
};

const InviteButton = () => {
  const mutation = useInviteListCollaborator("list-1");
  return <button type="button" onClick={() => mutation.mutate("cleo")}>Invite cleo</button>;
};

afterEach(() => {
  act(() => clearToasts());
});

describe("list mutation error toasts in Turkish", () => {
  it("localizes like, update and collaborator invite failures", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    server.use(
      http.post("*/api/lists/list-1/like", () =>
        HttpResponse.json({ error: { message: "English detail", code: "SERVER_ERROR" } }, { status: 500 }),
      ),
      http.patch("*/api/lists/list-1", () =>
        HttpResponse.json({ error: { message: "English detail", code: "SERVER_ERROR" } }, { status: 500 }),
      ),
      http.post("*/api/lists/list-1/collaborators", () =>
        HttpResponse.json({ error: { message: "English detail", code: "SERVER_ERROR" } }, { status: 500 }),
      ),
    );
    render(
      <QueryClientProvider client={createClient()}>
        <ListLikeButton />
        <ListUpdateButton />
        <InviteButton />
        <Toaster />
      </QueryClientProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Like list" }));
    expect((await screen.findByRole("status")).textContent).toContain("Bu liste beğenilemedi");
    act(() => clearToasts());

    await user.click(screen.getByRole("button", { name: "Update list" }));
    expect((await screen.findByRole("status")).textContent).toContain("Liste kaydedilemedi");
    act(() => clearToasts());

    await user.click(screen.getByRole("button", { name: "Invite cleo" }));
    expect((await screen.findByRole("status")).textContent).toContain("Davet gönderilemedi");
  });
});
