import { useTranslation } from "react-i18next";

export const ReviewCard = () => {
  const { t } = useTranslation();
  return (
    <div className="surface">
      <div className="p-4 text-sm text-muted-foreground">
        {t("reviews.detail.card.placeholder")}
      </div>
    </div>
  );
};
