import { ViewTransition, type ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { morphName, sceneOf, scenes, type SceneKey } from "../domain/scenes";
import { formatTimecode } from "../domain/timecode";

interface SceneHeroProps {
  readonly sceneKey: SceneKey;
  readonly title: string;
  readonly lead?: ReactNode;
  readonly aside?: ReactNode;
}

/** En-tête éditorial centré compact, identique sur toutes les pages. */
export async function SceneHero({ sceneKey, title, lead, aside }: SceneHeroProps) {
  const t = await getTranslations("journey");
  const scene = sceneOf(sceneKey);
  const number = String(scene.number).padStart(2, "0");
  const total = String(scenes.length).padStart(2, "0");

  return (
    <ViewTransition name={morphName(sceneKey)} share="morph" default="none">
      <header className="mx-auto flex max-w-2xl flex-col items-center gap-2 text-center">
        <span className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.22em] text-muted sm:text-[10px]">
          <span aria-hidden className="h-px w-6 bg-gold/60 sm:w-8" />
          <span>
            {t("scene", { number })} / {total} · {formatTimecode(scene.runtime)}
          </span>
          <span aria-hidden className="h-px w-6 bg-gold/60 sm:w-8" />
        </span>

        <h1 className="title-display text-4xl text-ndop sm:text-5xl">{title}</h1>

        {lead ? <p className="max-w-xl text-sm leading-relaxed text-zinc">{lead}</p> : null}

        {aside ? <div className="pt-1">{aside}</div> : null}
      </header>
    </ViewTransition>
  );
}
