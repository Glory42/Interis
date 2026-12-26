import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { ReportContentDialog } from "@/components/reports/ReportContentDialog";
import { setActiveLocale } from "@/features/locale/locale-runtime";

describe("ReportContentDialog in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("renders Turkish chrome and submits the selected report", async () => {
    let receivedBody: unknown = null;
    server.use(
      http.post("*/api/reports", async ({ request }) => {
        receivedBody = await request.json();
        return HttpResponse.json({ success: true });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(
      <ReportContentDialog
        isOpen
        onClose={() => {}}
        targetType="list"
        targetId="list-1"
      />,
    );

    expect(await screen.findByText("Listeyi bildir")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Spam" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Taciz" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Uygunsuz içerik" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Diğer" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Ek ayrıntılar (isteğe bağlı)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "İptal" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "bildirimi gönder" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bildirim penceresini kapat" })).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Taciz" }));
    await user.type(screen.getByPlaceholderText("Ek ayrıntılar (isteğe bağlı)"), "  taciz  ");
    await user.click(screen.getByRole("button", { name: "bildirimi gönder" }));

    expect(
      await screen.findByText("Teşekkürler — bu içerik inceleme için bildirildi."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kapat" })).toBeInTheDocument();
    expect(receivedBody).toEqual({
      targetType: "list",
      targetId: "list-1",
      reason: "harassment",
      details: "taciz",
    });
  });

  it("maps API errors to Turkish copy", async () => {
    server.use(
      http.post("*/api/reports", () =>
        HttpResponse.json(
          { error: { message: "English detail", code: "SERVER_ERROR" } },
          { status: 500 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(
      <ReportContentDialog
        isOpen
        onClose={() => {}}
        targetType="comment"
        targetId="comment-1"
      />,
    );

    expect(await screen.findByText("Yorumu bildir")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "bildirimi gönder" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Bizim tarafımızda bir şeyler ters gitti. Lütfen tekrar dene.",
    );
    expect(screen.queryByText("English detail")).not.toBeInTheDocument();
  });

  it.each([
    ["review", "İncelemeyi bildir"],
    ["post", "Gönderiyi bildir"],
    ["post_comment", "Yorumu bildir"],
    ["list", "Listeyi bildir"],
  ] as const)("localizes the title for %s targets", async (targetType, title) => {
    renderWithProviders(
      <ReportContentDialog
        isOpen
        onClose={() => {}}
        targetType={targetType}
        targetId="target-1"
      />,
    );
    expect(await screen.findByText(title)).toBeInTheDocument();
    cleanup();
  });
});
