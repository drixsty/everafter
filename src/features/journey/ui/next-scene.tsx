"use client";

import { useTranslations } from "next-intl";
import { nextScene } from "../domain/roles";
import { sceneOf, scenes, type SceneKey } from "../domain/scenes";
import { useJourney } from "./journey-provider";
import { SceneLink } from "./scene-link";

/** Barre de transition épurée et statique aux formes pilules de la charte. */
export function NextScene({ current }: { readonly current: SceneKey }) {
  const t = useTranslations("journey");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const { role } = useJourney();
  const nextKey = nextScene(current, role);

  if (!nextKey) {
    return (
      <div className="soft-shadow flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-paper px-5 py-4 ring-1 ring-ink/6 sm:px-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] font-medium text-muted">
            {t("end")}
          </span>
          <span className="text-lg font-semibold tracking-[-0.02em] text-ink sm:text-xl">
            {t("backHome")}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SceneLink
            href="/"
            direction="back"
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-ecru px-5 text-xs font-medium text-ink transition-colors hover:bg-ink/10"
          >
            <span aria-hidden>←</span>
            <span>{tNav("home")}</span>
          </SceneLink>
          <SceneLink
            href="/rsvp"
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-cobalt px-5 text-xs font-semibold text-paper shadow-[0_8px_20px_-6px_rgba(39,85,230,0.5)] transition-colors hover:bg-ink"
          >
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-paper/90" />
            <span>{tCommon("confirmPresence")}</span>
            <span aria-hidden>→</span>
          </SceneLink>
        </div>
      </div>
    );
  }

  const next = sceneOf(nextKey);
  return (
    <div className="soft-shadow flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-paper px-5 py-4 ring-1 ring-ink/6 sm:px-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="inline-flex items-center gap-2 text-[11px] font-medium text-muted">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
          <span>
            {t("scene", { number: String(next.number).padStart(2, "0") })} / {String(scenes.length).padStart(2, "0")}
          </span>
        </span>
        <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2.5">
          <span className="text-lg font-semibold tracking-[-0.02em] text-ink sm:text-xl">
            {tNav(next.key)}
          </span>
          <span className="truncate text-xs text-zinc">
            {t(`taglines.${next.key}`)}
          </span>
        </div>
      </div>

      <SceneLink
        href={next.href}
        className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 text-xs font-medium text-paper"
      >
        <span>{t("next")}</span>
        <span aria-hidden>→</span>
      </SceneLink>
    </div>
  );
}
