import { useTranslation } from "react-i18next";

// Subtle, token-only notice shown when Turkish UI falls back to English metadata.
export const TranslationFallbackNotice = () => {
  const { t } = useTranslation();
  return (
    <p
      role="note"
      className="body-s mt-3 inline-flex max-w-xl items-start rounded-[3px] border border-[color:var(--line)] bg-foreground/[0.03] px-3 py-2 text-muted-foreground"
    >
      {t("mediaDetail.translationFallbackNotice")}
    </p>
  );
};
