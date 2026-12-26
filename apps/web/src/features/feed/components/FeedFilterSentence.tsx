import { useTranslation } from "react-i18next";
import { SentenceSelect, type SentenceOption } from "@/components/ui/SentenceSelect";
import type { FeedFilter } from "@/features/feed/types";

// "Showing everything from people you follow." The underlined word picks films or TV.
export const FeedFilterSentence = ({ filter, onChange }: { filter: FeedFilter; onChange: (filter: FeedFilter) => void }) => {
  const { t } = useTranslation();
  const options: SentenceOption<FeedFilter>[] = [
    { value: "all", label: t("feed.filter.options.allLabel"), word: t("feed.filter.options.allWord") },
    { value: "movie", label: t("feed.filter.options.movieLabel"), word: t("feed.filter.options.movieWord") },
    { value: "serial", label: t("feed.filter.options.serialLabel"), word: t("feed.filter.options.serialWord") },
  ];

  return (
    <div className="body-s text-muted-foreground">
      {t("feed.filter.prefix")}
      <SentenceSelect value={filter} options={options} onChange={onChange} />
      {t("feed.filter.suffix")}
    </div>
  );
};
