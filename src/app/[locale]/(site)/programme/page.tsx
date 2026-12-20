import { ViewTransition } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { city, weddingDays } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { NextScene } from "@/features/journey/ui/next-scene";
import { Credits } from "@/features/studio/ui/credits";
import { ProgrammeViewer } from "@/features/wedding/ui/programme-viewer";
import { initLocale } from "@/i18n/init-page";
import { Container } from "@/shared/ui/container";

const direction = {
  "scene-forward": "scene-forward",
  "scene-back": "scene-back",
  default: "none",
} as const;

/** Page Programme minimaliste et compacte : un feuillet unique à deux colonnes. */
export default async function ProgrammePage() {
  await initLocale();
  const t = await getTranslations("programme");
  const format = await getFormatter();
  const monthLabel = format.dateTime(new Date(weddingDays[0].startsAt), { month: "long", year: "numeric" });

  return (
    <ViewTransition enter={direction} exit={direction} default="none">
      <div className="flex flex-1 flex-col bg-cream">
        <Container className="flex min-h-dvh flex-col justify-center gap-6 pb-10 pt-[68px] sm:pt-14">
          <header className="mx-auto flex flex-col items-center gap-1.5 text-center">
            <span className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.24em] text-muted sm:text-[10px]">
              <span aria-hidden className="h-px w-6 bg-gold/60 sm:w-8" />
              <span>{city} · {monthLabel}</span>
              <span aria-hidden className="h-px w-6 bg-gold/60 sm:w-8" />
            </span>
            <h1 className="title-display text-4xl text-ndop sm:text-5xl">{t("title")}</h1>
          </header>

          <ProgrammeViewer days={weddingDays} />

          <aside className="mx-auto flex w-full max-w-5xl items-center justify-center gap-3 text-center">
            <HiddenClue id="programme" className="shrink-0" />
            <p className="text-xs text-muted">{t("rainNote")}</p>
          </aside>
        </Container>

        <Container className="max-w-5xl pb-4">
          <NextScene current="programme" />
        </Container>

        <Credits />
      </div>
    </ViewTransition>
  );
}
