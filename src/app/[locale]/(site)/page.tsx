import { ViewTransition } from "react";
import { getTranslations } from "next-intl/server";
import { city, couple, weddingStartsAt } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { FilmStrip } from "@/features/home/ui/film-strip";
import { RoleDeck } from "@/features/home/ui/role-deck";
import { SaveTheDateVideo } from "@/features/home/ui/save-the-date-video";
import { SceneLink } from "@/features/journey/ui/scene-link";
import { BurstDoodle, SparklesDoodle, SquiggleDoodle } from "@/features/journey/ui/stickers/doodles";
import { SunSticker } from "@/features/journey/ui/stickers/sun-sticker";
import { ColdOpen } from "@/features/studio/ui/cold-open";
import { Countdown } from "@/features/wedding/ui/countdown";
import { initLocale } from "@/i18n/init-page";
import { buttonClasses } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";
import { MonoLabel } from "@/shared/ui/mono-label";

const direction = { "scene-forward": "scene-forward", "scene-back": "scene-back", default: "none" } as const;

/** Scène 00 : le save the date défile, l'invité choisit sa carte, le film commence. */
export default async function HomePage() {
  await initLocale();
  const t = await getTranslations("home");
  const tJourney = await getTranslations("journey");
  const tCommon = await getTranslations("common");

  return (
    <ViewTransition enter={direction} exit={direction} default="none">
      <ColdOpen />
      <section className="relative -mt-[76px] overflow-hidden pt-[76px]">
        <div className="absolute inset-0">
          <SaveTheDateVideo />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-cream/95 via-cream/70 to-cream" />
          <div aria-hidden className="grid-paper pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply" />
        </div>

        <Container className="relative z-10 flex flex-col items-center gap-6 pb-4 pt-16 text-center sm:pt-24">
          <span className="flex items-center gap-3 rounded-full border-2 border-ink bg-paper py-1 pl-1 pr-4 text-sm font-medium">
            <SunSticker className="h-8 w-8 animate-spin-slow" />
            {t("eyebrow", { city })}
          </span>
          <div className="relative">
            <SparklesDoodle className="absolute -left-14 top-0 hidden h-12 w-12 sm:block" />
            <SquiggleDoodle className="absolute -right-16 -top-6 hidden h-14 w-16 sm:block" />
            <BurstDoodle className="absolute -top-10 left-1/3 h-8 w-12" />
            <h1 className="title-display max-w-4xl text-5xl sm:text-7xl md:text-8xl">{t("title")}</h1>
          </div>
          <p className="font-serif text-3xl text-ndop sm:text-4xl">
            {couple.first} <span className="text-coral">&amp;</span> {couple.second}
          </p>
          <p className="max-w-xl text-lg text-zinc">{t("lead")}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <SceneLink href="/rsvp" className={buttonClasses("ink")}>
              {tCommon("confirmPresence")} <span aria-hidden>⚡</span>
            </SceneLink>
            <a href="#film" className={buttonClasses("ghost")}>
              {tJourney("film.title")}
            </a>
          </div>
          <Countdown target={weddingStartsAt} />
        </Container>

        <Container className="relative z-10 flex flex-col items-center gap-2 pt-10">
          <h2 className="title-display text-3xl">{tJourney("pick")}</h2>
          <p className="text-sm text-zinc">{tJourney("pickHint")}</p>
          <RoleDeck />
        </Container>
      </section>

      <Container className="flex flex-col gap-10 pb-24 pt-10">
        <FilmStrip />
        <div className="flex items-center justify-center gap-3">
          <HiddenClue id="home" />
          <MonoLabel>{t("clueHint")}</MonoLabel>
        </div>
      </Container>
    </ViewTransition>
  );
}
