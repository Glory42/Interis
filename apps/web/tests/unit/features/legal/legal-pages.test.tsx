import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { LEGAL_CONTROLLER } from "@/features/legal/controller";
import { LegalConsentNotice } from "@/features/legal/components/LegalConsentNotice";
import { LegalDocumentPage } from "@/features/legal/components/LegalDocumentPage";
import { LegalIndexPage } from "@/features/legal/components/LegalIndexPage";
import { LEGAL_DOCUMENTS, getLegalDocument } from "@/features/legal/registry";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { renderWithProviders } from "../../../support/render/render-with-providers";

describe("legal documents", () => {
  it("registers all required English and Turkish documents with paths, related links and contact", () => {
    expect(LEGAL_DOCUMENTS.map((document) => document.id)).toEqual([
      "privacy",
      "terms",
      "cookies",
      "privacy-tr",
      "terms-tr",
      "cookies-tr",
      "kvkk",
    ]);

    for (const document of LEGAL_DOCUMENTS) {
      expect(document.path).toBe(`/legal/${document.id}`);
      expect(document.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(document.version).toMatch(/^\d+\.\d+$/);
      expect(document.sections.length).toBeGreaterThanOrEqual(5);
      expect(JSON.stringify(document)).toContain(LEGAL_CONTROLLER.email);

      const relatedIds = document.related.map((related) => related.id).sort();
      const otherIds = LEGAL_DOCUMENTS.filter((other) => other.id !== document.id)
        .map((other) => other.id)
        .sort();
      expect(relatedIds).toEqual(otherIds);
      expect(JSON.stringify(document)).not.toMatch(/\b(?:TODO|TBD|lorem ipsum|placeholder)\b/i);
    }
  });

  it("publishes cross-linked English and Turkish variants of Privacy, Terms and Cookies", () => {
    const pairs = [
      ["privacy", "privacy-tr"],
      ["terms", "terms-tr"],
      ["cookies", "cookies-tr"],
    ] as const;
    for (const [englishId, turkishId] of pairs) {
      const english = getLegalDocument(englishId);
      const turkish = getLegalDocument(turkishId);
      expect(english.language).toBe("en");
      expect(turkish.language).toBe("tr");
      expect(turkish.title).not.toBe(english.title);
      expect(english.related.some((related) => related.id === turkishId)).toBe(true);
      expect(turkish.related.some((related) => related.id === englishId)).toBe(true);
      expect(turkish.related.some((related) => related.id === "kvkk")).toBe(true);
      expect(english.related.some((related) => related.id === "kvkk")).toBe(true);
      const turkishText = JSON.stringify(turkish);
      expect(turkishText).not.toContain(LEGAL_CONTROLLER.capacity);
      expect(turkishText).not.toContain(LEGAL_CONTROLLER.jurisdiction);
      expect(turkishText).toContain(LEGAL_CONTROLLER.tr.capacity);
      expect(turkishText).toContain(LEGAL_CONTROLLER.tr.jurisdiction);
    }
    const kvkk = JSON.stringify(getLegalDocument("kvkk"));
    expect(kvkk).not.toContain(LEGAL_CONTROLLER.capacity);
    expect(kvkk).not.toContain(LEGAL_CONTROLLER.jurisdiction);
    expect(kvkk).toContain(LEGAL_CONTROLLER.tr.capacity);
    expect(kvkk).toContain(LEGAL_CONTROLLER.tr.jurisdiction);
  });

  it("includes the core KVKK and privacy disclosures", () => {
    const privacy = JSON.stringify(getLegalDocument("privacy")).toLowerCase();
    expect(privacy).toContain("data controller");
    expect(privacy).toContain("legal bases");
    expect(privacy).toContain("retention");
    expect(privacy).toContain("your rights");

    const kvkk = JSON.stringify(getLegalDocument("kvkk"));
    expect(kvkk).toContain("Veri sorumlusu");
    expect(kvkk).toContain("Hukuki sebepler");
    expect(kvkk).toContain("KVKK");
  });

  it("renders a document page with its title, sections and contact", async () => {
    const document = getLegalDocument("cookies");
    renderWithProviders(<LegalDocumentPage document={document} />, {
      routePath: "/legal/cookies",
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Cookie Policy" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "2. Strictly necessary cookies" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: LEGAL_CONTROLLER.email })[0]).toHaveAttribute(
      "href",
      `mailto:${LEGAL_CONTROLLER.email}`,
    );
  });

  it("lists English and Turkish legal documents on the legal index", async () => {
    setActiveLocale("en", { persist: false });
    renderWithProviders(<LegalIndexPage />, { routePath: "/legal/" });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Legal documents" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "English documents" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Türkçe belgeler" })).toBeInTheDocument();
    for (const [title, path] of [
      ["Privacy Policy", "/legal/privacy"],
      ["Terms of Service", "/legal/terms"],
      ["Cookie Policy", "/legal/cookies"],
      ["KVKK Aydınlatma Metni", "/legal/kvkk"],
      ["Gizlilik Politikası", "/legal/privacy-tr"],
      ["Hizmet Koşulları", "/legal/terms-tr"],
      ["Çerez Politikası", "/legal/cookies-tr"],
    ] as const) {
      expect(screen.getByRole("link", { name: title })).toHaveAttribute("href", path);
    }
  });

  it("renders the signup consent checkbox with links to terms, privacy and KVKK", async () => {
    renderWithProviders(
      <LegalConsentNotice accepted={false} onAcceptedChange={() => undefined} />,
      { routePath: "/register" },
    );

    const checkbox = await screen.findByRole("checkbox", { name: /at least 16/i });
    expect(checkbox).not.toBeChecked();
    expect(checkbox).toBeRequired();
    expect(screen.getByRole("link", { name: "Terms of Service" })).toHaveAttribute(
      "href",
      "/legal/terms",
    );
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/legal/privacy",
    );
    expect(screen.getByRole("link", { name: "KVKK Aydınlatma Metni" })).toHaveAttribute(
      "href",
      "/legal/kvkk",
    );
  });
});
