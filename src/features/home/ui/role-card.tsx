"use client";

import { ViewTransition, type CSSProperties, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { Role } from "@/features/journey/domain/roles";
import { morphName, sceneOf, type SceneKey } from "@/features/journey/domain/scenes";
import { useJourney } from "@/features/journey/ui/journey-provider";
import { SceneBackdrop } from "@/features/journey/ui/scene-backdrop";
import { SceneLink } from "@/features/journey/ui/scene-link";

interface RoleCardProps {
  readonly role: Role;
  readonly offset: number;
  readonly order: number;
  readonly open: boolean;
  readonly onHoverScene?: (key: SceneKey | null) => void;
}

/**
 * Carte chapitre intégrée à la timeline d'accueil :
 * — Mobile : carrousel centré au pouce.
 * — Desktop : colonne alignée sous son marqueur de timeline (01 → 05),
 *   avec reflet curseur et focus-dimming des cartes voisines.
 */
export function RoleCard({ role, order, open, onHoverScene }: RoleCardProps) {
  const t = useTranslations("journey.roles");
  const { choose } = useJourney();
  const scene = sceneOf(role.path[0]);

  const delay = open ? `${80 + order * 55}ms` : "0ms";
  const style = { transitionDelay: delay } as CSSProperties;

  const onPointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const mx = ((event.clientX - rect.left) / rect.width) * 100;
    const my = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty("--mx", `${mx.toFixed(1)}%`);
    event.currentTarget.style.setProperty("--my", `${my.toFixed(1)}%`);
  };

  return (
    <SceneLink
      href={scene.href}
      onClick={() => choose(role.id)}
      onPointerEnter={() => onHoverScene?.(scene.key)}
      onPointerMove={onPointerMove}
      onFocus={() => onHoverScene?.(scene.key)}
      onBlur={() => onHoverScene?.(null)}
      tabIndex={open ? 0 : -1}
      style={style}
      className={cn(
        "group relative w-[72vw] max-w-[270px] shrink-0 snap-center sm:w-[52vw] md:w-full md:max-w-none",
        "transition-all duration-500 ease-soft active:scale-[0.98]",
        "md:group-hover/deck:[&:not(:hover)]:scale-[0.98] md:group-hover/deck:[&:not(:hover)]:opacity-68",
        open
          ? "translate-y-0 opacity-100 md:hover:-translate-y-1.5"
          : "pointer-events-none translate-y-14 scale-95 opacity-0",
      )}
    >
      <ViewTransition name={morphName(scene.key)} share="morph" default="none">
        <article className="card-shadow relative flex h-[min(52dvh,360px)] min-h-[250px] w-full flex-col justify-between overflow-hidden rounded-[22px] bg-ndop p-4 text-white ring-1 ring-white/25 transition-all duration-300 group-hover:ring-gold/80 md:h-[min(46dvh,320px)] md:min-h-[220px] lg:p-5">
          <SceneBackdrop sceneKey={scene.key} className="object-top group-hover:scale-[1.06] group-hover:brightness-[1.14]" />

          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/32 to-midnight/12 transition-opacity duration-500 ease-soft group-hover:opacity-62"
          />

          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 hidden opacity-0 transition-opacity duration-400 lg:block lg:group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(240px circle at var(--mx, 50%) var(--my, 35%), rgba(239,227,202,0.28), transparent 68%)",
            }}
          />

          <span className="relative z-10 flex items-center justify-between gap-2">
            <span className="rounded-full bg-white/18 px-3 py-1 text-[10px] font-medium tracking-[0.06em] text-white/95 backdrop-blur-md transition-colors group-hover:bg-white/32 group-hover:text-white">
              {t(`${role.id}.kicker`)}
            </span>
            <span className="font-mono text-[10px] text-champagne/90 md:hidden">
              {String(scene.number).padStart(2, "0")}
            </span>
          </span>

          <div className="relative z-10 flex flex-col gap-1.5">
            <h2 className="title-display text-[28px] leading-tight text-white/92 drop-shadow-sm transition-all duration-300 group-hover:text-white group-hover:drop-shadow-[0_2px_14px_rgba(255,255,255,0.34)] md:text-[24px] lg:text-[28px]">
              {t(`${role.id}.title`)}
            </h2>
            <p className="line-clamp-2 text-[12px] leading-snug text-white/80 transition-colors group-hover:text-white md:text-[11px] lg:text-[12px]">
              {t(`${role.id}.body`)}
            </p>
            <span className="mt-2 flex items-center justify-between rounded-full bg-white/22 px-3.5 py-2 text-[11px] font-medium text-white backdrop-blur-md transition-all duration-300 group-hover:bg-white group-hover:text-ndop md:py-1.5">
              <span>{t(`${role.id}.cta`)}</span>
              <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </span>
          </div>
        </article>
      </ViewTransition>
    </SceneLink>
  );
}
