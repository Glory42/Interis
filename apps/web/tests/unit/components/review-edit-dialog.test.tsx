import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../support/msw/server";
import { ReviewEditDialog } from "@/components/reviews/ReviewEditDialog";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const renderDialog = (onClose: () => void = () => {}) => {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ReviewEditDialog
        isOpen
        onClose={onClose}
        reviewId="review-1"
        initialContent="original content"
        containsSpoilers={false}
      />
    </QueryClientProvider>,
  );
};

describe("ReviewEditDialog", () => {
  it("saves and closes on success", async () => {
    server.use(
      http.put("*/api/reviews/review-1", async () =>
        HttpResponse.json({
          id: "review-1",
          content: "updated content",
          containsSpoilers: false,
          updatedAt: "2026-01-01T00:00:00.000Z",
        }),
      ),
    );

    const user = userEvent.setup();
    let closed = false;
    renderDialog(() => {
      closed = true;
    });

    const textarea = screen.getByRole("textbox");
    await user.clear(textarea);
    await user.type(textarea, "updated content");
    await user.click(screen.getByRole("button", { name: "save" }));

    await waitFor(() => expect(closed).toBe(true));
  });

  it("saves a flipped spoiler flag on its own", async () => {
    let sent: unknown = null;
    server.use(
      http.put("*/api/reviews/review-1", async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({
          id: "review-1",
          content: "original content",
          containsSpoilers: true,
          updatedAt: "2026-01-01T00:00:00.000Z",
        });
      }),
    );

    const user = userEvent.setup();
    renderDialog();

    expect(screen.getByRole("button", { name: "save" })).toBeDisabled();
    await user.click(screen.getByRole("switch", { name: "Contains spoilers" }));
    await user.click(screen.getByRole("button", { name: "save" }));

    await waitFor(() =>
      expect(sent).toEqual({ content: "original content", containsSpoilers: true }),
    );
  });

  it("renders its chrome, fields and actions in Turkish", () => {
    setActiveLocale("tr", { persist: false });
    renderDialog();

    expect(screen.getByRole("textbox", { name: "İnceleme" })).toHaveValue("original content");
    expect(screen.getByText("İNCELEMEYİ DÜZENLE")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "İncelemeyi düzenleme penceresini kapat" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Spoiler içeriyor" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "iptal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "kaydet" })).toBeDisabled();
  });

  it("localizes API errors in the review editor", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.put("*/api/reviews/review-1", () =>
        HttpResponse.json(
          { error: { message: "English server detail", code: "VALIDATION_ERROR" } },
          { status: 400 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderDialog();

    const textarea = await screen.findByRole("textbox", { name: "İnceleme" });
    await user.clear(textarea);
    await user.type(textarea, "Güncellenmiş içerik");
    await user.click(screen.getByRole("button", { name: "kaydet" }));

    expect(
      await screen.findByText("Lütfen işaretli alanları kontrol edip tekrar dene."),
    ).toBeInTheDocument();
  });

  it("does not close and does not throw an unhandled rejection when the save fails", async () => {
    server.use(
      http.put("*/api/reviews/review-1", () =>
        HttpResponse.json({ error: "nope" }, { status: 400 }),
      ),
    );

    const user = userEvent.setup();
    let closed = false;
    renderDialog(() => {
      closed = true;
    });

    const textarea = screen.getByRole("textbox");
    await user.clear(textarea);
    await user.type(textarea, "updated content");
    await user.click(screen.getByRole("button", { name: "save" }));

    // Wait for the rejected mutateAsync to settle - runDialogSubmit must
    // swallow it, and the dialog must stay open.
    expect(await screen.findByText("nope")).toBeInTheDocument();
    expect(closed).toBe(false);
  });
});
