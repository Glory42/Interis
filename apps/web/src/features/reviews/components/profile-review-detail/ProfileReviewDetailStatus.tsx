import { useTranslation } from "react-i18next";
import { DocumentSkeleton, LineRowsSkeleton } from "@/components/ui/PageSkeletons";

export const ProfileReviewDetailPending = () => {
  const { t } = useTranslation();
  return (
    <DocumentSkeleton label={t("reviews.detail.loading")}>
      <LineRowsSkeleton count={3} />
    </DocumentSkeleton>
  );
};

export const ProfileReviewDetailError = () => {
  const { t } = useTranslation();
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="rounded-lg border border-destructive/45 bg-destructive/10 p-5 text-sm text-destructive">
        {t("reviews.detail.loadError")}
      </div>
    </div>
  );
};
