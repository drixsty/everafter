"use client";

import { ViewTransition, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { Role } from "@/features/journey/domain/roles";
import { morphName, sceneOf } from "@/features/journey/domain/scenes";
import { useJourney } from "@/features/journey/ui/journey-provider";
import { sceneBg } from "@/features/journey/ui/scene-color";
import { SceneLink } from "@/features/journey/ui/scene-link";
import { Sticker } from "@/features/journey/ui/stickers/sticker";
import { useTilt } from "./use-tilt";

interface RoleCardProps {
  readonly role: Role;
  /** Position dans l'éventail : -2 … 2. */
  readonly offset: number;
  readonly order: number;
}

/**
 * Une carte d'entrée dans le film. Elle s'incline sous le pointeur, se soulève au survol
 * et, au clic, se transforme en en-tête de la scène choisie (morph ViewTransition).
 */
export function RoleCard({ role, offset, order }: RoleCardProps) {
  const t = useTranslations("journey.roles");
  const { choose } = useJourney();
  const tilt = useTilt();
  const scene = sceneOf(role.path[0]);

  const style = {
    "--fan-rotate": `${offset * 5}deg`,
    "--fan-lift": `${Math.abs(offset) * Math.abs(offset) * 9}px`,
  } as CSSProperties;

  return (
    <SceneLink
      href={scene.href}
      onClick={() => choose(role.id)}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      style={style}
      className={cn(
        "group relative w-[78vw] max-w-[260px] shrink-0 snap-center [perspective:900px]",
        "md:-mx-1 md:w-[218px] md:[transform:translateY(var(--fan-lift))_rotate(var(--fan-rotate))]",
        "md:transition-transform md:duration-500 md:ease-bounce md:hover:z-20 md:hover:[transform:translateY(-28px)_rotate(0deg)_scale(1.05)]",
        "focus-visible:z-20",
      )}
    >
      {/* Distribution des cartes à l'arrivée : couche séparée de l'éventail (transform). */}
      <span className="block animate-deal" style={{ animationDelay: `${300 + order * 90}ms` }}>
      <ViewTransition name={morphName(scene.key)} share="morph" default="none">
        <article
          className={cn(
            "card-shadow flex aspect-[3/4.2] flex-col justify-between overflow-hidden rounded-[32px] border-2 border-ink p-5",
            "transition-transform duration-200 [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]",
            sceneBg[scene.color],
          )}
        >
          <span className="self-start rounded-full border-2 border-ink bg-paper px-3 py-1 text-xs font-semibold">
            {t(`${role.id}.kicker`)}
          </span>
          <Sticker
            name={scene.sticker}
            className="mx-auto h-28 w-28 transition-transform duration-500 ease-bounce group-hover:-rotate-6 group-hover:scale-110"
          />
          <span className="flex flex-col gap-1">
            <span className="title-display text-[28px]">{t(`${role.id}.title`)}</span>
            <span className="text-sm leading-snug text-ink/75">{t(`${role.id}.body`)}</span>
            <span className="mt-2 flex items-center justify-between rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper">
              {t(`${role.id}.cta`)}
              <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </span>
        </article>
      </ViewTransition>
      </span>
    </SceneLink>
  );
}
