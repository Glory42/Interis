import { useState } from "react";
import { Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ShareModal } from "@/components/share/ShareModal";
import { Button } from "@/components/ui/button";
import { recapPath } from "@/features/interis-wrap/interis-wrap-model";
import { storyCardUrl } from "@/features/interis-wrap/story/story-share";
import { usePrefetchStoryCard } from "@/features/interis-wrap/hooks/usePrefetchStoryCard";
import { useWrapShareThemes } from "@/features/interis-wrap/hooks/useWrapShareThemes";

type RecapShareButtonProps = {
  username: string;
  year: number;
  title: string;
  personaId?: string | null;
};

// Opens the shared share dialog; link/social actions live in the global modal.
export const RecapShareButton = ({
  username,
  year,
  title,
  personaId,
}: RecapShareButtonProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const { imageThemes, defaultImageThemeId } = useWrapShareThemes(personaId);
  usePrefetchStoryCard(username, year, defaultImageThemeId);

  const openShare = () => {
    setShareUrl(new URL(recapPath(username, year), window.location.origin).toString());
    setIsOpen(true);
  };

  return (
    <>
      <Button variant="secondary" size="md" onClick={openShare}>
        <Share2 aria-hidden className="size-3.5" />
        {t("interisWrap.share.button")}
      </Button>
      <ShareModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        url={shareUrl}
        title={title}
        text={t("interisWrapStory.share.text")}
        imageFileName={`interis-${year}-wrap.jpg`}
        imageThemes={imageThemes}
        defaultImageThemeId={defaultImageThemeId}
        imageUrlForTheme={(themeId) => storyCardUrl(username, year, themeId)}
      />
    </>
  );
};
