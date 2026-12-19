import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { landingKicker } from "@/features/easter-eggs/late-show";
import { useIsRedRoomTheme } from "@/features/theme/useIsRedRoomTheme";

export const LandingHero = ({ specimen, now = new Date() }: { specimen: ReactNode; now?: Date }) => {
  const isRedRoomTheme = useIsRedRoomTheme();
  const ratingCopy = isRedRoomTheme ? "give it a light rating from 1 to 10" : "give it a rocket rating from 1 to 10";

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-10 pb-6 lg:grid-cols-[1fr_26rem] lg:items-center lg:pt-16">
      <div>
        <p className="kicker text-primary">
          {isRedRoomTheme ? "Holiday print · a diary for films and TV" : landingKicker(now)}
        </p>
        <h1 className="display-1 mt-2 leading-[0.95] text-foreground">Every watch, remembered.</h1>
        <p className="body mt-4 max-w-xl text-muted-foreground">
          Log what you watch, {ratingCopy}, track shows one episode at a time, and see what the people you follow are watching.
        </p>
        <div className="mt-6 hidden flex-wrap items-center gap-2 sm:flex">
          <Button asChild size="lg">
            <Link to="/register">Start your diary, free</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/login">Log in</Link>
          </Button>
        </div>
        <Link to="/movies" className="body-s mt-4 inline-block text-foreground underline decoration-[color:var(--line-strong)] underline-offset-4 hover:decoration-[color:var(--primary)]">
          Browse films and TV without an account →
        </Link>
        <p className="mono-meta mt-6 uppercase text-muted-foreground">
          {isRedRoomTheme ? "Diary · Lights · Reels · Feed" : "Diary · Rockets · Reels · Feed"}
        </p>
      </div>
      {specimen}
    </section>
  );
};
