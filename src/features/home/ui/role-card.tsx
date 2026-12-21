"use client";

import { type CSSProperties, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import type { Role } from "@/features/journey/domain/roles";
import { sceneOf, type SceneKey } from "@/features/journey/domain/scenes";
import { useJourney } from "@/features/journey/ui/journey-provider";
import { SceneBackdrop } from "@/features/journey/ui/scene-backdrop";
import { SceneLink } from "@/features/journey/ui/scene-link";
import { cn } from "@/shared/lib/cn";

interface RoleCardProps {
  readonly role: Role;
  readonly offset: number;
  readonly order: number;
  readonly open: boolean;
  readonly onHoverScene?: (key: SceneKey | null) => void;
}

/** Inclinaisons subtiles, cordons équilibrés et ancrage exact sur la courbe parabolique pour 4 cartes. */
const hangingStyles = [
  { tilt: "-rotate-[1.6deg]", cord: "h-4 lg:h-5", wireOffset: "md:mt-[2px]" },
  { tilt: "rotate-[1.2deg]", cord: "h-7 lg:h-8", wireOffset: "md:mt-[9px]" },
  { tilt: "-rotate-[1deg]", cord: "h-5 lg:h-6", wireOffset: "md:mt-[9px]" },
  { tilt: "rotate-[1.5deg]", cord: "h-6 lg:h-7", wireOffset: "md:mt-[2px]" },
] as const;

const dotColorClass: Record<SceneKey, string> = {
  histoire: "bg-cobalt",
  programme: "bg-gold",
  album: "bg-sage",
  infos: "bg-slate-accent",
  jeux: "bg-ink",
};

/**
 * Carte badge suspendue alignée sur la charte Blobs :
 * — Coins doux `rounded-[24px]`, typographie Inter unifiée, pastille couleur discrète.
 * — Cordon fin ancré sur le fil dégradé, photo nette sans texte superposé, flèche circulaire ↗.
 */
export function RoleCard({ role, order, open, onHoverScene }: RoleCardProps) {
  const t = useTranslations("journey.roles");
  const { choose } = useJourney();
  const scene = sceneOf(role.path[0]);
  const hang = hangingStyles[order % hangingStyles.length];

  const delay = open ? `${70 + order * 55}ms` : "0ms";
  const style = { transitionDelay: delay } as CSSProperties;

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const mx = ((event.clientX - rect.left) / rect.width) * 100;
    const my = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty("--mx", `${mx.toFixed(1)}%`);
    event.currentTarget.style.setProperty("--my", `${my.toFixed(1)}%`);
  };

  return (
    <div
      style={style}
      className={cn(
        "flex w-[74vw] max-w-[268px] shrink-0 snap-center flex-col items-center sm:w-[46vw] md:w-full md:max-w-none",
        hang.wireOffset,
        "transition-all duration-600 ease-soft",
        open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-10 opacity-0",
      )}
    >
      {/* Cordon vertical ancré sur le fil tendu (desktop) */}
      <div aria-hidden className="hidden flex-col items-center md:flex">
        <span className="h-2 w-2 rounded-full bg-paper shadow-sm ring-2 ring-ink/35" />
        <span className={cn("w-px bg-gradient-to-b from-ink/35 to-ink/15", hang.cord)} />
        <span className="z-10 -mb-2 flex h-3.5 w-2.5 items-end justify-center rounded-full bg-paper shadow-sm ring-1 ring-ink/20">
          <span className="mb-0.5 h-1 w-1 rounded-full bg-ink/40" />
        </span>
      </div>

      <SceneLink
        href={scene.href}
        onClick={() => choose(role.id)}
        onPointerEnter={() => onHoverScene?.(scene.key)}
        onPointerMove={onPointerMove}
        onFocus={() => onHoverScene?.(scene.key)}
        onBlur={() => onHoverScene?.(null)}
        tabIndex={open ? 0 : -1}
        className={cn(
          "group relative block w-full origin-top transition-all duration-400 ease-soft active:scale-[0.98]",
          "md:group-hover/deck:[&:not(:hover)]:opacity-80",
          hang.tilt,
          "md:hover:z-20 md:hover:-translate-y-1.5 md:hover:rotate-0",
        )}
      >
        <article className="relative flex w-full flex-col gap-2.5 overflow-hidden rounded-[24px] bg-paper/94 p-3 pt-4 shadow-[0_14px_34px_-16px_rgba(17,19,24,0.22)] ring-1 ring-ink/8 backdrop-blur-md transition-all duration-300 group-hover:bg-paper group-hover:shadow-[0_24px_46px_-18px_rgba(17,19,24,0.3)] group-hover:ring-cobalt/30">
          {/* Encoche du badge en haut au centre */}
          <span
            aria-hidden
            className="absolute left-1/2 top-2 h-1 w-7 -translate-x-1/2 rounded-full bg-ecru ring-1 ring-ink/10"
          />

          {/* Reflet satiné discret au passage de la souris */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-20 hidden opacity-0 transition-opacity duration-400 lg:block lg:group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(220px circle at var(--mx, 50%) var(--my, 30%), rgba(255,255,255,0.45), transparent 70%)",
            }}
          />

          {/* En-tête micro : pastille couleur + catégorie + numéro */}
          <div className="flex items-center justify-between gap-2 px-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <span aria-hidden className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotColorClass[scene.key])} />
              <span className="truncate">{t(`${role.id}.kicker`)}</span>
            </span>
            <span className="shrink-0 tabular-nums text-ink/45">
              {String(scene.number).padStart(2, "0")}
            </span>
          </div>

          {/* Cadre photo net et doux */}
          <div className="relative aspect-[5/3.5] w-full overflow-hidden rounded-[16px] bg-ecru ring-1 ring-ink/5">
            <SceneBackdrop
              sceneKey={scene.key}
              className="object-top transition-transform duration-500 ease-soft group-hover:scale-[1.05]"
            />
          </div>

          {/* Titre et sous-titre */}
          <div className="flex flex-col gap-0.5 px-1 text-left">
            <h2 className="truncate text-[16px] font-bold leading-tight tracking-[-0.025em] text-ink lg:text-[17px]">
              {t(`${role.id}.title`)}
            </h2>
            <p className="line-clamp-1 text-[11px] leading-snug text-zinc">
              {t(`${role.id}.body`)}
            </p>
          </div>

          {/* Pied épuré sans trait de séparation */}
          <div className="flex items-center justify-between gap-2 px-1 pb-0.5 pt-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.09em] text-zinc transition-colors group-hover:text-ink">
              {t(`${role.id}.cta`)}
            </span>
            <span
              aria-hidden
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] text-paper transition-all duration-300 group-hover:bg-cobalt group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            >
              ↗
            </span>
          </div>
        </article>
      </SceneLink>
    </div>
  );
}
