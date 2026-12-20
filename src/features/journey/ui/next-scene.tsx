"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { nextScene } from "../domain/roles";
import { sceneOf, type SceneKey } from "../domain/scenes";
import { useJourney } from "./journey-provider";
import { sceneBg } from "./scene-color";
import { SceneLink } from "./scene-link";
import { Sticker } from "./stickers/sticker";

/** Fin de scène : comme un épisode, on propose la suite du parcours de l'invité. */
export function NextScene({ current }: { readonly current: SceneKey }) {
  const t = useTranslations("journey");
  const tNav = useTranslations("nav");
  const { role } = useJourney();
  const nextKey = nextScene(current, role);

  if (!nextKey) {
    return (
      <SceneLink
        href="/"
        direction="back"
        className="reveal group flex items-center justify-between gap-6 rounded-[32px] bg-ink p-8 text-paper"
      >
        <span className="flex flex-col gap-2">
          <span className="label-mono text-paper/60">{t("end")}</span>
          <span className="title-display text-3xl sm:text-4xl">{t("backHome")}</span>
        </span>
        <span className="text-4xl transition-transform group-hover:-translate-x-2">←</span>
      </SceneLink>
    );
  }

  const next = sceneOf(nextKey);
  return (
    <SceneLink
      href={next.href}
      className={cn(
        "reveal card-shadow group relative flex items-center justify-between gap-6 overflow-hidden rounded-[32px] border-2 border-ink p-8",
        sceneBg[next.color],
      )}
    >
      <span className="flex flex-col gap-2">
        <span className="label-mono text-ink/70">
          {t("next")} · {t("scene", { number: String(next.number).padStart(2, "0") })}
        </span>
        <span className="title-display text-4xl sm:text-5xl">{tNav(next.key)}</span>
        <span className="font-medium text-ink/75">{t(`taglines.${next.key}`)}</span>
      </span>
      <Sticker name={next.sticker} className="h-24 w-24 shrink-0 transition-transform duration-300 ease-bounce group-hover:-rotate-6 group-hover:scale-110" />
    </SceneLink>
  );
}
