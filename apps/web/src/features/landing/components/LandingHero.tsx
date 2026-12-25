import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { isLateShow } from "@/features/easter-eggs/late-show";
import { LanguageSwitcher } from "@/features/locale/components/LanguageSwitcher";
import { useIsRedRoomTheme } from "@/features/theme/useIsRedRoomTheme";

export const LandingHero = ({ specimen, now = new Date() }: { specimen: ReactNode; now?: Date }) => {
  const { t } = useTranslation();
  const isRedRoomTheme = useIsRedRoomTheme();
  const ratingCopy = isRedRoomTheme
    ? t("landing.hero.ratingLight")
    : t("landing.hero.ratingRocket");
  const kicker = isRedRoomTheme
    ? t("landing.hero.kickerRedRoom")
    : isLateShow(now)
      ? t("landing.hero.kickerLateShow")
      : t("landing.hero.kicker");

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-10 pb-6 lg:grid-cols-[1fr_26rem] lg:items-center lg:pt-16">
      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="kicker text-primary">{kicker}</p>
          <LanguageSwitcher className="md:hidden" />
        </div>
        <h1 className="display-1 mt-2 leading-[0.95] text-foreground">{t("landing.hero.heading")}</h1>
        <p className="body mt-4 max-w-xl text-muted-foreground">
          {t("landing.hero.body", { rating: ratingCopy })}
        </p>
        <div className="mt-6 hidden flex-wrap items-center gap-2 sm:flex">
          <Button asChild size="lg">
            <Link to="/register">{t("landing.hero.startDiary")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/login">{t("landing.hero.logIn")}</Link>
          </Button>
        </div>
        <Link to="/movies" className="body-s mt-4 inline-block text-foreground underline decoration-[color:var(--line-strong)] underline-offset-4 hover:decoration-[color:var(--primary)]">
          {t("landing.hero.browse")}
        </Link>
        <p className="mono-meta mt-6 uppercase text-muted-foreground">
          {isRedRoomTheme ? t("landing.hero.metaRedRoom") : t("landing.hero.meta")}
        </p>
      </div>
      {specimen}
    </section>
  );
};
