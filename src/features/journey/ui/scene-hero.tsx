import { type ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { sceneOf, scenes, type SceneKey } from "../domain/scenes";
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
    <header className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-paper px-3.5 py-1 text-[11px] font-medium text-zinc shadow-[0_1px_2px_rgba(17,19,24,0.05)] ring-1 ring-ink/8">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
        <span>
          {t("scene", { number })} / {total} · {formatTimecode(scene.runtime)}
        </span>
      </span>

      <h1 className="title-display text-4xl text-ink sm:text-5xl">{title}</h1>

      {lead ? <p className="max-w-xl text-sm leading-relaxed text-zinc sm:text-[15px]">{lead}</p> : null}

      {aside ? <div className="pt-1">{aside}</div> : null}
    </header>
  );
}
