import { ViewTransition, type ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { cn } from "@/shared/lib/cn";
import { morphName, sceneOf, type SceneKey } from "../domain/scenes";
import { sceneBg } from "./scene-color";
import { Sticker } from "./stickers/sticker";
import { SparklesDoodle } from "./stickers/doodles";

interface SceneHeroProps {
  readonly sceneKey: SceneKey;
  readonly title: string;
  readonly lead?: ReactNode;
  readonly aside?: ReactNode;
}

/** L'ouverture de chaque scène : la carte choisie à l'accueil s'agrandit et devient ce bandeau. */
export async function SceneHero({ sceneKey, title, lead, aside }: SceneHeroProps) {
  const t = await getTranslations("journey");
  const scene = sceneOf(sceneKey);

  return (
    <ViewTransition name={morphName(sceneKey)} share="morph" default="none">
      <header
        className={cn(
          "card-shadow relative overflow-hidden rounded-[36px] border-2 border-ink px-6 pb-10 pt-8 sm:px-12 sm:pb-14 sm:pt-12",
          sceneBg[scene.color],
        )}
      >
        <div className="relative z-10 flex max-w-2xl flex-col gap-5">
          <div className="flex items-center gap-3">
            <span className="rounded-full border-2 border-ink bg-paper px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em]">
              {t("scene", { number: String(scene.number).padStart(2, "0") })}
            </span>
            {aside}
          </div>
          <h1 className="title-display text-5xl sm:text-7xl">{title}</h1>
          {lead ? <p className="max-w-xl text-lg font-medium leading-relaxed text-ink/80">{lead}</p> : null}
        </div>
        <Sticker
          name={scene.sticker}
          className="absolute -bottom-4 right-4 h-36 w-36 animate-float [--tilt:-8deg] sm:right-12 sm:h-56 sm:w-56"
        />
        <SparklesDoodle className="absolute right-[38%] top-6 hidden h-12 w-12 sm:block" />
      </header>
    </ViewTransition>
  );
}
