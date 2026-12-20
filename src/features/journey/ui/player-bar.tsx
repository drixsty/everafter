"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { sceneOf, type SceneKey } from "../domain/scenes";
import { elapsed, formatTimecode } from "../domain/timecode";
import { sceneBg } from "./scene-color";

/**
 * Signature Lonside Studio : la page se lit comme un plan.
 * Le défilement fait avancer le timecode et la barre de lecture.
 */
export function PlayerBar({ sceneKey }: { readonly sceneKey: SceneKey }) {
  const t = useTranslations("journey.player");
  const tNav = useTranslations("nav");
  const scene = sceneOf(sceneKey);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? window.scrollY / max : 1);
      });
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const current = elapsed(progress, scene.runtime);

  return (
    <div
      role="progressbar"
      aria-label={t("label")}
      aria-valuemin={0}
      aria-valuemax={scene.runtime}
      aria-valuenow={current}
      aria-valuetext={`${formatTimecode(current)} / ${formatTimecode(scene.runtime)}`}
      className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4"
    >
      <div className="card-shadow flex w-full max-w-md items-center gap-3 rounded-full bg-ink px-4 py-2.5 text-paper">
        <span className={cn("h-2.5 w-2.5 shrink-0 animate-pulse rounded-full", sceneBg[scene.color])} />
        <span className="font-mono text-[11px] uppercase tracking-[0.14em]">
          {t("scene", { number: String(scene.number).padStart(2, "0") })} · {tNav(scene.key)}
        </span>
        <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-paper/20">
          <span
            className={cn("absolute inset-y-0 left-0 rounded-full", sceneBg[scene.color])}
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </span>
        <span className="font-mono text-[11px] tabular-nums text-paper/70">
          {formatTimecode(current)} / {formatTimecode(scene.runtime)}
        </span>
      </div>
    </div>
  );
}
