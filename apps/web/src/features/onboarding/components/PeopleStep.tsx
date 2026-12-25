import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { OnboardingFooter } from "@/features/onboarding/components/OnboardingFooter";
import { FollowSuggestionList } from "@/features/social/components/FollowSuggestionList";

export const ONBOARDING_SUGGESTIONS_LIMIT = 15;

type PeopleStepProps = {
  onBack: () => void;
  onFinish: () => void;
  isFinishing: boolean;
};

// Step 2: people whose taste overlaps yours; following fills the feed.
export const PeopleStep = ({ onBack, onFinish, isFinishing }: PeopleStepProps) => {
  const { t } = useTranslation();
  return (
    <div>
      <h1 className="display-3 text-foreground">{t("onboarding.people.title")}</h1>
      <p className="body-s mt-1 max-w-xl text-muted-foreground">
        {t("onboarding.people.description")}
      </p>

      <FollowSuggestionList
        limit={ONBOARDING_SUGGESTIONS_LIMIT}
        className="mt-4 max-w-xl"
        emptyText={t("onboarding.people.empty")}
      />

      <OnboardingFooter>
        <div className="flex items-center gap-3">
          <Button type="button" variant="ghost" onClick={onBack} disabled={isFinishing}>
            {t("onboarding.people.back")}
          </Button>
          <Button type="button" variant="ghost" onClick={onFinish} disabled={isFinishing} className="ml-auto">
            {t("onboarding.people.skip")}
          </Button>
          <Button type="button" onClick={onFinish} loading={isFinishing}>
            {t("onboarding.people.goToFeed")}
          </Button>
        </div>
      </OnboardingFooter>
    </div>
  );
};
