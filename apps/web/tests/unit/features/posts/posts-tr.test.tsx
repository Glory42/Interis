import { afterEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MutationCache, QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { useLikePost, useUnlikePost } from "@/features/posts/hooks/usePosts";
import { showMutationErrorToast } from "@/lib/mutation-error-toast";
import { clearToasts, useToasts } from "@/lib/toast";

const LikePostButton = () => {
  const mutation = useLikePost("p1");
  return (
    <button type="button" onClick={() => mutation.mutate()}>
      Like post
    </button>
  );
};

const UnlikePostButton = () => {
  const mutation = useUnlikePost("p1");
  return (
    <button type="button" onClick={() => mutation.mutate()}>
      Unlike post
    </button>
  );
};

const Toaster = () => (
  <div>
    {useToasts().map((toast) => (
      <p key={toast.id} role="status">
        {toast.title} {toast.detail}
      </p>
    ))}
  </div>
);

const makeClient = () =>
  new QueryClient({
    mutationCache: new MutationCache({ onError: showMutationErrorToast }),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

afterEach(() => act(() => clearToasts()));

describe("post mutation toasts in Turkish", () => {
  it("localizes like and unlike failures with the server code", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    server.use(
      http.post("*/api/posts/p1/like", () =>
        HttpResponse.json({ error: { message: "English detail", code: "SERVER_ERROR" } }, { status: 500 }),
      ),
      http.delete("*/api/posts/p1/like", () =>
        HttpResponse.json({ error: { message: "English detail", code: "SERVER_ERROR" } }, { status: 500 }),
      ),
    );
    const queryClient = makeClient();
    renderWithProviders(
      <>
        <LikePostButton />
        <UnlikePostButton />
        <Toaster />
      </>,
      { queryClient },
    );

    await user.click(await screen.findByRole("button", { name: "Like post" }));
    let toast = await screen.findByRole("status");
    expect(toast).toHaveTextContent("Bu gönderi beğenilemedi");
    expect(toast).toHaveTextContent("Bizim tarafımızda bir şeyler ters gitti. Lütfen tekrar dene.");
    act(() => clearToasts());

    await user.click(await screen.findByRole("button", { name: "Unlike post" }));
    toast = await screen.findByRole("status");
    expect(toast).toHaveTextContent("Bu gönderinin beğenisi kaldırılamadı");
    expect(toast).toHaveTextContent("Bizim tarafımızda bir şeyler ters gitti. Lütfen tekrar dene.");
  });
});
