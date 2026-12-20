"use client";

import { useTranslations } from "next-intl";
import { nextScene } from "../domain/roles";
import { sceneOf, scenes, type SceneKey } from "../domain/scenes";
import { useJourney } from "./journey-provider";
import { SceneLink } from "./scene-link";

/** Barre de transition simple, lisible et ergonomique vers le chapitre suivant (sans effet au survol). */
export function NextScene({ current }: { readonly current: SceneKey }) {
  const t = useTranslations("journey");
  const tNav = useTranslations("nav");
  const { role } = useJourney();
  const nextKey = nextScene(current, role);

  if (!nextKey) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-paper px-5 py-4 ring-1 ring-ink/10 sm:px-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {t("end")}
          </span>
          <span className="font-serif text-xl font-medium leading-tight text-ndop sm:text-2xl">
            {t("backHome")}
          </span>
        </div>

        <SceneLink
          href="/"
          direction="back"
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-ndop px-4 text-xs font-medium text-paper"
        >
          <span aria-hidden>←</span>
          <span>{tNav("home")}</span>
        </SceneLink>
      </div>
    );
  }

  const next = sceneOf(nextKey);
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-paper px-5 py-4 ring-1 ring-ink/10 sm:px-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {t("scene", { number: String(next.number).padStart(2, "0") })} / {String(scenes.length).padStart(2, "0")}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2.5">
          <span className="font-serif text-xl font-medium leading-tight text-ndop sm:text-2xl">
            {tNav(next.key)}
          </span>
          <span className="truncate text-xs text-zinc">
            {t(`taglines.${next.key}`)}
          </span>
        </div>
      </div>

      <SceneLink
        href={next.href}
        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-ndop px-4 text-xs font-medium text-paper"
      >
        <span>{t("next")}</span>
        <span aria-hidden>→</span>
      </SceneLink>
    </div>
  );
}
