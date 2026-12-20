"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { remainingUntil, timelineProgress, type Remaining } from "../domain/countdown";

const pad = (value: number) => String(value).padStart(2, "0");

interface CountdownProps {
  readonly target: string;
  readonly tone?: "dark" | "light";
  readonly className?: string;
}

/** Compte à rebours façon timeline de film graduée vers le jour J (JJ). */
export function Countdown({ target, tone = "light", className }: CountdownProps) {
  const t = useTranslations("home.countdown");
  const [remaining, setRemaining] = useState<Remaining | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      setRemaining(remainingUntil(target, now));
      setProgress(timelineProgress(target, now));
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  if (remaining?.started) {
    return (
      <p className={cn("font-serif text-2xl italic", tone === "dark" ? "text-champagne" : "text-ndop")}>
        {t("started")}
      </p>
    );
  }

  const pct = Math.min(96, Math.max(6, Math.round(progress * 100)));
  const isDark = tone === "dark";

  const units = [
    { value: remaining ? String(remaining.days) : "—", label: t("days") },
    { value: remaining ? pad(remaining.hours) : "—", label: t("hours") },
    { value: remaining ? pad(remaining.minutes) : "—", label: t("minutes") },
    { value: remaining ? pad(remaining.seconds) : "—", label: t("seconds") },
  ];

  return (
    <div
      className={cn(
        "soft-shadow flex w-[min(92vw,420px)] flex-col gap-2 rounded-2xl px-4 py-2.5 backdrop-blur-md md:w-full md:max-w-[1260px] md:px-6 md:py-3",
        isDark ? "bg-white/12 text-white ring-1 ring-white/20" : "bg-paper/92 text-ink ring-1 ring-ink/8",
        className,
      )}
      role="timer"
      aria-live="off"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-baseline gap-2.5 font-mono tabular-nums">
          {units.map((unit) => (
            <span key={unit.label} className="flex items-baseline gap-0.5">
              <span className={cn("text-sm font-semibold sm:text-[15px]", isDark ? "text-white" : "text-ndop")}>
                {unit.value}
              </span>
              <span className={cn("text-[9px] uppercase tracking-[0.1em]", isDark ? "text-white/65" : "text-muted")}>
                {unit.label}
              </span>
            </span>
          ))}
        </span>

        <span
          className={cn(
            "shrink-0 rounded-md px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]",
            isDark ? "bg-gold text-midnight" : "bg-ndop text-champagne",
          )}
        >
          {t("dDay")}
        </span>
      </div>

      {/* Piste graduée continue reliant le décompte au jour J */}
      <div className="relative flex h-4 items-center">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 flex justify-between opacity-25">
          {Array.from({ length: 49 }, (_, i) => (
            <span
              key={i}
              className={cn("w-px", isDark ? "bg-white" : "bg-ink", i % 6 === 0 ? "h-2.5" : "h-1.5")}
            />
          ))}
        </div>

        <span
          aria-hidden
          className={cn("absolute inset-x-0 h-[2px] rounded-full", isDark ? "bg-white/20" : "bg-line")}
        />
        <span
          aria-hidden
          className="absolute left-0 h-[2px] rounded-full bg-ndop transition-[width] duration-700 ease-soft"
          style={{ width: `${pct}%` }}
        />
        <span
          aria-hidden
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-700 ease-soft"
          style={{ left: `${pct}%` }}
        >
          <span className="block h-3 w-3 rounded-full bg-gold ring-4 ring-gold/25" />
        </span>
        <span
          aria-hidden
          className={cn("absolute right-0 h-2.5 w-2.5 rounded-full", isDark ? "bg-white" : "bg-ndop")}
        />
      </div>
    </div>
  );
}
