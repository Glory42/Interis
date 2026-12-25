import { useTranslation } from "react-i18next";
import { FollowSuggestionList } from "@/features/social/components/FollowSuggestionList";

export const FEED_SUGGESTIONS_LIMIT = 8;

// The Following Feed is empty until you follow someone; this is the way in.
export const FindPeopleSection = () => {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="find-people-heading" className="mb-6 overflow-hidden rounded-[3px] border border-[color:var(--line)]">
      <div className="slate mono-meta uppercase">
        <span id="find-people-heading">{t("feed.findPeople.heading")}</span>
        <span>{t("feed.findPeople.byTaste")}</span>
      </div>
      <div className="px-4 pt-2 pb-1">
        <p className="body-s pt-1 text-muted-foreground">
          {t("feed.findPeople.body")}
        </p>
        <FollowSuggestionList limit={FEED_SUGGESTIONS_LIMIT} />
      </div>
    </section>
  );
};
