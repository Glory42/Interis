import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { ShareModal } from "@/components/share/ShareModal";

const baseProps = {
  isOpen: true,
  onClose: vi.fn(),
  url: "https://interis.example/recap/glory42/2025",
  title: "Glory's 2025 Interis Wrap",
  text: "My Interis Wrap on Interis.",
  imageUrl: "https://interis.example/api/public/og/recap-story/glory42/2025.jpg",
  imageFileName: "interis-2025-wrap.jpg",
};

const setNavigator = (values: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(navigator, key, { configurable: true, value });
  }
};

describe("ShareModal", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(new Blob(["jpeg"], { type: "image/jpeg" }), { status: 200 })),
    );
    setNavigator({ clipboard: { writeText: vi.fn(async () => undefined), write: undefined }, share: undefined });
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: vi.fn(() => "blob:card"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: vi.fn(),
    });
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    for (const key of ["clipboard", "share", "canShare"]) {
      Reflect.deleteProperty(navigator, key);
    }
    Reflect.deleteProperty(URL, "createObjectURL");
    Reflect.deleteProperty(URL, "revokeObjectURL");
  });

  it("shows the card preview, social destinations, and copies the link", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(async () => undefined);
    setNavigator({ clipboard: { writeText, write: undefined } });
    renderWithProviders(<ShareModal {...baseProps} />);

    expect(await screen.findByRole("dialog", { name: "Glory's 2025 Interis Wrap" })).toBeInTheDocument();
    expect(screen.getByAltText("Share card preview")).toHaveAttribute("src", baseProps.imageUrl);
    expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/?text="),
    );
    expect(screen.getByRole("link", { name: "X" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://x.com/intent/post"),
    );
    expect(screen.getByRole("link", { name: "Telegram" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://t.me/share/url"),
    );
    expect(screen.getByRole("link", { name: "Reddit" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://www.reddit.com/submit"),
    );
    expect(screen.getByRole("link", { name: "Facebook" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://www.facebook.com/sharer/sharer.php"),
    );
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      expect.stringContaining("mailto:?subject="),
    );

    await user.click(screen.getByRole("button", { name: "Copy link" }));
    expect(writeText).toHaveBeenCalledWith(baseProps.url);
    expect(await screen.findByText("Link copied")).toBeInTheDocument();
  });

  it("shows the image failure state and keeps link sharing available", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(async () => undefined);
    setNavigator({ clipboard: { writeText, write: undefined }, share: undefined });
    renderWithProviders(<ShareModal {...baseProps} />);

    fireEvent.error(await screen.findByAltText("Share card preview"));
    expect(
      (await screen.findAllByText("The share image couldn't be loaded.")).length,
    ).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "Copy link" }));
    expect(writeText).toHaveBeenCalledWith(baseProps.url);
    expect(await screen.findByText("Link copied")).toBeInTheDocument();
  });

  it("downloads the share image", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ShareModal {...baseProps} />);

    await user.click(await screen.findByRole("button", { name: "Download image" }));
    expect(await screen.findByText("Image downloaded")).toBeInTheDocument();
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledTimes(1);
  });

  it("explains when copying an image is unsupported", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ShareModal {...baseProps} />);

    await user.click(await screen.findByRole("button", { name: "Copy image" }));
    expect(
      await screen.findByText("Copying images isn't supported in this browser — download it instead."),
    ).toBeInTheDocument();
  });

  it("uses native share when the browser exposes it", async () => {
    const share = vi.fn(async () => undefined);
    setNavigator({ share });
    const user = userEvent.setup();
    renderWithProviders(<ShareModal {...baseProps} imageUrl={null} />);

    await user.click(await screen.findByRole("button", { name: "Share…" }));
    await waitFor(() =>
      expect(share).toHaveBeenCalledWith({
        title: baseProps.title,
        text: baseProps.text,
        url: baseProps.url,
      }),
    );
    expect(await screen.findByText("Shared")).toBeInTheDocument();
  });

  it("forwards the selected theme card file to native share", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(new Blob(["jpeg"], { type: "image/jpeg" }), {
          status: 200,
          headers: { "content-type": "image/jpeg" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const share = vi.fn(async () => undefined);
    setNavigator({ share, canShare: () => true });
    const user = userEvent.setup();
    const imageUrlForTheme = (themeId: string) =>
      `https://interis.example/api/public/og/recap-story/glory42/2025.jpg?theme=${themeId}`;
    renderWithProviders(
      <ShareModal
        {...baseProps}
        imageThemes={[
          { id: "wrap", label: "Wrap", swatches: ["#080706", "#f4efe4"] },
          { id: "null-log", label: "NULL://LOG", swatches: ["#000000", "#00ff88"] },
        ]}
        defaultImageThemeId="wrap"
        imageUrlForTheme={imageUrlForTheme}
      />,
    );

    await user.click(await screen.findByRole("button", { name: "Next card look" }));
    await user.click(screen.getByRole("button", { name: "Share…" }));

    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(imageUrlForTheme("null-log"));
    const data = share.mock.calls[0]![0] as ShareData & { files?: File[] };
    expect(data.files?.[0]?.name).toBe("interis-2025-wrap.jpg");
    expect(data.title).toBe(baseProps.title);
  });

  it("lets the user pick a card theme and uses that image for actions", async () => {
    const fetchMock = vi.fn(
      async () => new Response(new Blob(["jpeg"], { type: "image/jpeg" }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    const imageUrlForTheme = (themeId: string) =>
      `https://interis.example/api/public/og/recap-story/glory42/2025.jpg?theme=${themeId}`;
    renderWithProviders(
      <ShareModal
        {...baseProps}
        imageUrl={undefined}
        imageThemes={[
          { id: "wrap", label: "Wrap", swatches: ["#080706", "#f4efe4"] },
          { id: "null-log", label: "NULL://LOG", swatches: ["#000000", "#00ff88"] },
        ]}
        defaultImageThemeId="wrap"
        imageUrlForTheme={imageUrlForTheme}
      />,
    );

    expect(await screen.findByAltText("Share card preview")).toHaveAttribute(
      "src",
      imageUrlForTheme("wrap"),
    );
    expect(screen.getByText("Wrap")).toBeInTheDocument();
    expect(screen.getByText("1/2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next card look" }));
    expect(screen.getByAltText("Share card preview")).toHaveAttribute(
      "src",
      imageUrlForTheme("null-log"),
    );
    expect(screen.getByText("NULL://LOG")).toBeInTheDocument();
    expect(screen.getByText("2/2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous card look" }));
    expect(screen.getByAltText("Share card preview")).toHaveAttribute(
      "src",
      imageUrlForTheme("wrap"),
    );
    await user.click(screen.getByRole("button", { name: "Next card look" }));
    await user.click(screen.getByRole("button", { name: "Download image" }));
    expect(fetchMock).toHaveBeenCalledWith(imageUrlForTheme("null-log"));
  });
});
