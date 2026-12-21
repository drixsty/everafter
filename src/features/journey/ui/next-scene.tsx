"use client";

import { useTranslations } from "next-intl";
import { nextScene } from "../domain/roles";
import { sceneOf, scenes, type SceneKey } from "../domain/scenes";
import { useJourney } from "./journey-provider";
import { SceneLink } from "./scene-link";

/** Barre de transition compacte et statique (une seule ligne sur mobile pour le chapitre suivant). */
export function NextScene({ current }: { readonly current: SceneKey }) {
  const t = useTranslations("journey");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const { role } = useJourney();
  const nextKey = nextScene(current, role);

  if (!nextKey) {
    return (
      <div className="soft-shadow flex flex-col gap-3 rounded-[24px] bg-paper px-4 py-3.5 ring-1 ring-ink/6 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] font-medium text-muted">{t("end")}</span>
          <span className="truncate text-base font-semibold tracking-[-0.02em] text-ink sm:text-xl">
            {t("backHome")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <SceneLink
            href="/"
            direction="back"
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-ecru px-4 text-xs font-medium text-ink transition-colors hover:bg-ink/10 sm:px-5"
          >
            <span aria-hidden>←</span>
            <span>{tNav("home")}</span>
          </SceneLink>
          <SceneLink
            href="/rsvp"
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-cobalt px-4 text-xs font-semibold text-paper shadow-[0_8px_20px_-6px_rgba(39,85,230,0.5)] transition-colors hover:bg-ink sm:flex-initial sm:px-5"
          >
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-paper/90" />
            <span className="whitespace-nowrap">{tCommon("confirmPresence")}</span>
            <span aria-hidden>→</span>
          </SceneLink>
        </div>
      </div>
    );
  }

  const next = sceneOf(nextKey);
  return (
    <div className="soft-shadow flex items-center justify-between gap-3 rounded-[24px] bg-paper px-4 py-3.5 ring-1 ring-ink/6 sm:gap-4 sm:px-6 sm:py-4">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted sm:text-[11px]">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
          <span>
            {t("scene", { number: String(next.number).padStart(2, "0") })} / {String(scenes.length).padStart(2, "0")}
          </span>
        </span>
        <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2.5">
          <span className="truncate text-base font-semibold tracking-[-0.02em] text-ink sm:text-xl">
            {tNav(next.key)}
          </span>
          <span className="truncate text-[11px] text-zinc sm:text-xs">
            {t(`taglines.${next.key}`)}
          </span>
        </div>
      </div>

      <SceneLink
        href={next.href}
        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-xs font-medium text-paper transition-colors hover:bg-cobalt sm:px-5"
      >
        <span>{t("next")}</span>
        <span aria-hidden>→</span>
      </SceneLink>
    </div>
  );
}
