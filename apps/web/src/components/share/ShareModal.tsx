import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, Link2, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ModalHeader } from "@/components/ui/ModalHeader";
import { ModalShell } from "@/components/ui/ModalShell";
import { Button } from "@/components/ui/button";
import type { TranslationKey } from "@/features/locale/i18n";
import {
  canNativeShare,
  copyShareImage,
  downloadShareImage,
  shareNatively,
} from "@/lib/share-image";
import { cn } from "@/lib/utils";
import {
  buildShareDestinations,
  type ShareDestinationId,
} from "./share-destinations";
import { ShareDestinationIcon } from "./ShareDestinationIcon";
import { ShareCardPreview } from "./ShareCardPreview";
import { ShareCardThemeCaption } from "./ShareCardThemeCaption";
import type { ShareImageThemeOption } from "./share-types";

type ShareStatus =
  | "linkCopied"
  | "copyFailed"
  | "imageDownloaded"
  | "imageCopied"
  | "imageCopyUnsupported"
  | "imageFailed"
  | "shared"
  | "shareFailed";

const STATUS_KEYS: Record<ShareStatus, TranslationKey> = {
  linkCopied: "shared.share.linkCopied",
  copyFailed: "shared.share.copyFailed",
  imageDownloaded: "shared.share.imageDownloaded",
  imageCopied: "shared.share.imageCopied",
  imageCopyUnsupported: "shared.share.imageCopyUnsupported",
  imageFailed: "shared.share.imageFailed",
  shared: "shared.share.shared",
  shareFailed: "shared.share.shareFailed",
};

const ERROR_STATUSES = new Set<ShareStatus>([
  "copyFailed",
  "imageCopyUnsupported",
  "imageFailed",
  "shareFailed",
]);

const DESTINATION_LABEL_KEYS: Record<ShareDestinationId, TranslationKey> = {
  whatsapp: "shared.share.destinations.whatsapp",
  x: "shared.share.destinations.x",
  telegram: "shared.share.destinations.telegram",
  reddit: "shared.share.destinations.reddit",
  facebook: "shared.share.destinations.facebook",
  email: "shared.share.destinations.email",
};

export type ShareModalProps = {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  title: string;
  text: string;
  imageUrl?: string | null;
  imageFileName?: string;
  imageThemes?: readonly ShareImageThemeOption[];
  defaultImageThemeId?: string;
  imageUrlForTheme?: (themeId: string) => string | null;
};

export const ShareModal = ({ isOpen, ...rest }: ShareModalProps) =>
  isOpen ? <ShareModalContent {...rest} /> : null;

type ShareModalContentProps = Omit<ShareModalProps, "isOpen">;

const ShareModalContent = ({
  onClose,
  url,
  title,
  text,
  imageUrl = null,
  imageFileName = "interis-share.jpg",
  imageThemes = [],
  defaultImageThemeId,
  imageUrlForTheme,
}: ShareModalContentProps) => {
  const { t } = useTranslation();
  const [status, setStatus] = useState<ShareStatus | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [selectedThemeId, setSelectedThemeId] = useState(
    () => defaultImageThemeId ?? imageThemes[0]?.id ?? "",
  );
  const destinations = useMemo(
    () => buildShareDestinations({ title, text, url }),
    [text, title, url],
  );
  const hasNativeShare = canNativeShare();
  const hasThemePicker = imageThemes.length > 0 && Boolean(imageUrlForTheme);
  const resolvedImageUrl =
    hasThemePicker && imageUrlForTheme ? imageUrlForTheme(selectedThemeId) : imageUrl;
  const showPreview = hasThemePicker || Boolean(imageUrl);

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(null), 2600);
    return () => window.clearTimeout(timer);
  }, [status]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("linkCopied");
    } catch {
      setStatus("copyFailed");
    }
  };

  const downloadImage = async () => {
    if (!resolvedImageUrl) return;
    const ok = await downloadShareImage(resolvedImageUrl, imageFileName);
    setStatus(ok ? "imageDownloaded" : "imageFailed");
  };

  const copyImage = async () => {
    if (!resolvedImageUrl) return;
    const ok = await copyShareImage(resolvedImageUrl);
    setStatus(ok ? "imageCopied" : "imageCopyUnsupported");
  };

  const nativeShare = async () => {
    const result = await shareNatively({
      title,
      text,
      url,
      imageUrl: resolvedImageUrl,
      imageFileName,
    });
    if (result === "shared") setStatus("shared");
    if (result === "failed") setStatus("shareFailed");
  };

  return (
    <ModalShell
      onClose={onClose}
      containerClassName="max-w-3xl"
      ariaCloseLabel={t("shared.share.closeAria")}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="theme-modal-panel relative flex max-h-[min(90dvh,860px)] w-full flex-col overflow-hidden border border-border/80 bg-card/95 p-0 animate-fade-up"
      >
        <ModalHeader
          title={t("shared.share.title")}
          onClose={onClose}
          closeAriaLabel={t("shared.share.closeAria")}
        />
        <div className="overflow-y-auto p-4 sm:p-5">
          <div
            className={cn(
              "grid gap-5",
              showPreview && "md:grid-cols-[minmax(180px,260px)_minmax(0,1fr)]",
            )}
          >
          {showPreview ? (
            <ShareCardPreview
              alt={t("shared.share.previewAlt")}
              imageUrl={imageUrl}
              imageThemes={imageThemes}
              selectedThemeId={selectedThemeId}
              onSelectTheme={(themeId) => {
                setSelectedThemeId(themeId);
                setImageFailed(false);
                setStatus(null);
              }}
              imageUrlForTheme={imageUrlForTheme}
              failed={imageFailed}
              onError={() => {
                setImageFailed(true);
                setStatus("imageFailed");
              }}
            />
          ) : null}

          <div className="flex min-w-0 flex-col gap-4">
            <div className="min-w-0">
              <p className="kicker text-primary">{t("shared.share.title")}</p>
              <h2 className="mt-1.5 font-display text-xl leading-tight font-bold tracking-tight text-foreground sm:text-2xl">
                {title}
              </h2>
              {text ? (
                <p className="body-s mt-1.5 text-muted-foreground">{text}</p>
              ) : null}
            </div>

            <div>
              <p className="mono-meta mb-2 text-[9px] text-muted-foreground uppercase">
                {t("shared.share.destinationsLabel")}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {destinations.map(({ id, href }) => (
                  <a
                    key={id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-11 items-center gap-2.5 rounded-[3px] border border-[color:var(--line)] bg-[color:var(--surface-card-bg)] px-3 py-2 text-foreground transition-colors hover:border-primary/60 hover:bg-primary/5"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full border border-[color:var(--line)] bg-background/45 text-muted-foreground transition-colors group-hover:border-primary/50 group-hover:text-primary">
                      <ShareDestinationIcon id={id} className="size-3.5" />
                    </span>
                    <span className="min-w-0 truncate font-mono text-[10px] font-semibold tracking-[0.08em] uppercase">
                      {t(DESTINATION_LABEL_KEYS[id])}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="mono-meta mb-2 text-[9px] text-muted-foreground uppercase">
                {t("shared.share.linkLabel")}
              </p>
              <div className="flex items-center gap-2 rounded-[3px] border border-[color:var(--line)] bg-background/45 p-1 pl-3">
                <Link2 aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-muted-foreground">
                  {url}
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => void copyLink()}
                  className="shrink-0"
                >
                  {status === "linkCopied" ? (
                    <Check aria-hidden className="size-3.5 text-primary" />
                  ) : (
                    <Copy aria-hidden className="size-3.5" />
                  )}
                  {t("shared.share.copyLink")}
                </Button>
              </div>
            </div>

          </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-[color:var(--line)] pt-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 flex-1 items-center">
              {hasThemePicker ? (
                <ShareCardThemeCaption
                  themes={imageThemes}
                  selectedId={selectedThemeId}
                />
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5 sm:items-end">
              <p
                aria-live="polite"
                className={cn(
                  "min-h-5 font-mono text-[10px] tracking-[0.04em]",
                  status && ERROR_STATUSES.has(status)
                    ? "text-destructive"
                    : "text-primary",
                )}
              >
                {status ? t(STATUS_KEYS[status]) : null}
              </p>
              {resolvedImageUrl || hasNativeShare ? (
                <div className="flex flex-wrap gap-2">
                  {resolvedImageUrl ? (
                    <>
                      <Button
                        type="button"
                        variant="secondary"
                        size="md"
                        onClick={() => void downloadImage()}
                      >
                        <Download aria-hidden className="size-3.5" />
                        {t("shared.share.downloadImage")}
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="md"
                        onClick={() => void copyImage()}
                      >
                        <Copy aria-hidden className="size-3.5" />
                        {t("shared.share.copyImage")}
                      </Button>
                    </>
                  ) : null}
                  {hasNativeShare ? (
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      onClick={() => void nativeShare()}
                    >
                      <Share2 aria-hidden className="size-3.5" />
                      {t("shared.share.nativeShare")}
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </ModalShell>
  );
};
