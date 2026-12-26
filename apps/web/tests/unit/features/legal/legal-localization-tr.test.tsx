import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";
import { cleanup, screen, within } from "@testing-library/react";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { LEGAL_CONTROLLER } from "@/features/legal/controller";
import { LegalConsentNotice } from "@/features/legal/components/LegalConsentNotice";
import { LegalDocumentPage } from "@/features/legal/components/LegalDocumentPage";
import { LegalIndexPage } from "@/features/legal/components/LegalIndexPage";
import { getLegalDocument } from "@/features/legal/registry";
import { Route as LegalIndexRoute } from "@/routes/legal/index";
import { Route as LegalCookiesRoute } from "@/routes/legal/cookies";
import { Route as LegalKvkkRoute } from "@/routes/legal/kvkk";

type MetaEntry = Record<string, string>;
type HeadFn = (args: Record<string, unknown>) => { meta?: MetaEntry[] } | undefined;
type RouteLike = { options: { head?: unknown; errorComponent?: unknown } };

const metaTitle = (route: RouteLike): string | undefined => {
  const head = route.options.head as HeadFn | undefined;
  return head?.({})?.meta?.find((entry) => typeof entry.title === "string")?.title;
};

describe("legal page chrome in Turkish", () => {
  it("localizes meta, contents, contact and related headings while keeping document content authored", async () => {
    setActiveLocale("tr", { persist: false });
    const document = getLegalDocument("cookies");
    renderWithProviders(<LegalDocumentPage document={document} />, {
      routePath: "/legal/cookies",
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Cookie Policy" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("İngilizce · Yasal · Sürüm 1.3 · Yürürlük 2026-12-26"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "2. Strictly necessary cookies" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "İçindekiler" })).toBeInTheDocument();
    expect(screen.getByText("İletişim")).toBeInTheDocument();
    expect(screen.getByText("İlgili belgeler")).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: LEGAL_CONTROLLER.email })[0],
    ).toHaveAttribute("href", `mailto:${LEGAL_CONTROLLER.email}`);

    const relatedPaths = [
      "/legal/privacy",
      "/legal/privacy-tr",
      "/legal/kvkk",
      "/legal/terms",
      "/legal/terms-tr",
      "/legal/cookies-tr",
    ];
    const relatedLinks = screen.getAllByRole("link").filter((link) =>
      relatedPaths.includes(link.getAttribute("href") ?? ""),
    );
    expect(relatedLinks).toHaveLength(6);
    expect(screen.getByRole("link", { name: "Privacy — How we handle your personal data" })).toHaveAttribute(
      "href",
      "/legal/privacy",
    );
    expect(screen.getByRole("link", { name: "Gizlilik — Turkish translation" })).toHaveAttribute(
      "href",
      "/legal/privacy-tr",
    );
    expect(
      screen.getByRole("link", { name: "KVKK — KVKK Aydınlatma Metni (Türkçe)" }),
    ).toHaveAttribute("href", "/legal/kvkk");
    expect(screen.getByRole("link", { name: "Terms — Terms of Service" })).toHaveAttribute(
      "href",
      "/legal/terms",
    );
    expect(screen.getByRole("link", { name: "Koşullar — Turkish translation" })).toHaveAttribute(
      "href",
      "/legal/terms-tr",
    );
    expect(screen.getByRole("link", { name: "Çerezler — Turkish translation" })).toHaveAttribute(
      "href",
      "/legal/cookies-tr",
    );
  });

  it("keeps the Turkish document authored metadata and shows Turkish chrome", async () => {
    setActiveLocale("tr", { persist: false });
    const document = getLegalDocument("kvkk");
    const { container } = renderWithProviders(<LegalDocumentPage document={document} />, {
      routePath: "/legal/kvkk",
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "KVKK Aydınlatma Metni" }),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent("Türkçe · Yasal · Sürüm 1.3 · Yürürlük 2026-12-26");
    expect(screen.getByText("İçindekiler")).toBeInTheDocument();
    expect(screen.getByText("İlgili belgeler")).toBeInTheDocument();
  });

  it("renders the Turkish Privacy, Terms and Cookies translations with cross links", async () => {
    setActiveLocale("tr", { persist: false });
    const privacy = getLegalDocument("privacy-tr");
    const { container } = renderWithProviders(<LegalDocumentPage document={privacy} />, {
      routePath: "/legal/privacy-tr",
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Gizlilik Politikası" }),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent("Türkçe · Yasal · Sürüm 1.0 · Yürürlük 2026-12-26");
    expect(
      screen.getByRole("link", { name: "Privacy — İngilizce sürüm" }),
    ).toHaveAttribute("href", "/legal/privacy");
    expect(
      screen.getByRole("link", { name: "KVKK — KVKK Aydınlatma Metni" }),
    ).toHaveAttribute("href", "/legal/kvkk");
    cleanup();

    const terms = getLegalDocument("terms-tr");
    renderWithProviders(<LegalDocumentPage document={terms} />, { routePath: "/legal/terms-tr" });
    expect(
      await screen.findByRole("heading", { level: 1, name: "Hizmet Koşulları" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "3. İçeriğiniz" })).toBeInTheDocument();
    cleanup();

    const cookies = getLegalDocument("cookies-tr");
    renderWithProviders(<LegalDocumentPage document={cookies} />, { routePath: "/legal/cookies-tr" });
    expect(
      await screen.findByRole("heading", { level: 1, name: "Çerez Politikası" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cookies — İngilizce sürüm" })).toHaveAttribute(
      "href",
      "/legal/cookies",
    );
  });

  it("renders the consent notice in Turkish with links to authored documents", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <LegalConsentNotice accepted={false} onAcceptedChange={() => undefined} />,
      { routePath: "/register" },
    );

    const checkbox = await screen.findByRole("checkbox", {
      name: /En az 16 yaşındayım/,
    });
    expect(checkbox).not.toBeChecked();
    expect(checkbox).toBeRequired();
    expect(screen.getByText(/Okuyun:/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Hizmet Koşulları" })).toHaveAttribute(
      "href",
      "/legal/terms-tr",
    );
    expect(screen.getByRole("link", { name: "Gizlilik Politikası" })).toHaveAttribute(
      "href",
      "/legal/privacy-tr",
    );
    expect(screen.getByRole("link", { name: "KVKK Aydınlatma Metni" })).toHaveAttribute(
      "href",
      "/legal/kvkk",
    );
  });
});

describe("legal route chrome in Turkish", () => {
  it("localizes the legal index head while keeping authored document heads unchanged", () => {
    setActiveLocale("tr", { persist: false });

    expect(metaTitle(LegalIndexRoute)).toBe("Yasal · Interis");
    expect(metaTitle(LegalCookiesRoute)).toBe("Cookie Policy · Interis");
    expect(metaTitle(LegalKvkkRoute)).toBe("KVKK Aydınlatma Metni · Interis");
  });

  it("renders the legal index with English and Turkish headings in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<LegalIndexPage />, { routePath: "/legal/" });
    expect(
      await screen.findByRole("heading", { level: 1, name: "Yasal belgeler" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "İngilizce belgeler" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Türkçe belgeler" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Gizlilik Politikası" })).toHaveAttribute(
      "href",
      "/legal/privacy-tr",
    );
  });

  it("renders the localized legal index error fallback", async () => {
    setActiveLocale("tr", { persist: false });
    const Component = LegalIndexRoute.options.errorComponent as ComponentType<{
      error: Error;
      reset: () => void;
    }>;
    renderWithProviders(<Component error={new Error("boom")} reset={vi.fn()} />);
    expect(
      await screen.findByRole("heading", { name: "Yasal belge kullanılamıyor" }),
    ).toBeInTheDocument();
    cleanup();

    setActiveLocale("en", { persist: false });
    renderWithProviders(<Component error={new Error("boom")} reset={vi.fn()} />);
    expect(
      await screen.findByRole("heading", { name: "Legal document unavailable" }),
    ).toBeInTheDocument();
  });

  it("renders the localized legal route error fallback", async () => {
    setActiveLocale("tr", { persist: false });
    const Component = LegalCookiesRoute.options.errorComponent as ComponentType<{
      error: Error;
      reset: () => void;
    }>;
    renderWithProviders(<Component error={new Error("boom")} reset={vi.fn()} />);
    expect(
      await screen.findByRole("heading", { name: "Yasal belge kullanılamıyor" }),
    ).toBeInTheDocument();
    const wrapper = screen.getByRole("heading", { name: "Yasal belge kullanılamıyor" })
      .closest("div");
    expect(wrapper).toBeTruthy();
    cleanup();

    setActiveLocale("en", { persist: false });
    renderWithProviders(<Component error={new Error("boom")} reset={vi.fn()} />);
    expect(
      await screen.findByRole("heading", { name: "Legal document unavailable" }),
    ).toBeInTheDocument();
  });
});

describe("legal page related navigation", () => {
  it("uses the authored document titles and notes for cross links", async () => {
    setActiveLocale("tr", { persist: false });
    const privacy = getLegalDocument("privacy");
    renderWithProviders(<LegalDocumentPage document={privacy} />, {
      routePath: "/legal/privacy",
    });

    const footer = await screen.findByText("İlgili belgeler");
    const card = footer.closest("div")?.parentElement;
    expect(card).toBeTruthy();
    if (card) {
      expect(within(card).getByRole("link", { name: "KVKK — KVKK Aydınlatma Metni (Türkçe)" })).toBeInTheDocument();
      expect(within(card).getByRole("link", { name: "Cookies — Which cookies and browser storage we use" })).toBeInTheDocument();
      expect(within(card).getByRole("link", { name: "Terms — The rules for using Interis" })).toBeInTheDocument();
      expect(within(card).getByRole("link", { name: "Gizlilik — Turkish translation" })).toBeInTheDocument();
      expect(within(card).getByRole("link", { name: "Koşullar — Turkish translation" })).toBeInTheDocument();
      expect(within(card).getByRole("link", { name: "Çerezler — Turkish translation" })).toBeInTheDocument();
    }
  });
});
