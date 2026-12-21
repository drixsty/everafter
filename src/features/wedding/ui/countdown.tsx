"use client";

import { useEffect, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { remainingUntil, timelineProgress, type Remaining } from "../domain/countdown";

const pad = (value: number) => String(value).padStart(2, "0");

interface CountdownProps {
  readonly target: string;
  readonly tone?: "dark" | "light";
  readonly className?: string;
}

/** Compte à rebours minimaliste façon timeline de progression vers la date du mariage. */
export function Countdown({ target, tone = "light", className }: CountdownProps) {
  const t = useTranslations("home.countdown");
  const format = useFormatter();
  const [remaining, setRemaining] = useState<Remaining | null>(null);
  const [progress, setProgress] = useState(0);
  const targetLabel = format.dateTime(new Date(target), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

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
      <p className={cn("title-display text-2xl", tone === "dark" ? "text-paper" : "text-ink")}>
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
        "flex w-[min(92vw,420px)] flex-col gap-2.5 rounded-[24px] px-5 py-3 shadow-[0_12px_32px_-16px_rgba(15,61,58,0.18)] backdrop-blur-xl md:w-full",
        isDark
          ? "bg-white/14 text-paper ring-1 ring-white/20"
          : "bg-paper/82 text-ink ring-1 ring-ink/8",
        className,
      )}
      role="timer"
      aria-live="off"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="flex items-baseline gap-3 tabular-nums">
          {units.map((unit) => (
            <span key={unit.label} className="flex items-baseline gap-0.5">
              <span
                className={cn(
                  "text-[15px] font-bold tracking-[-0.02em] sm:text-base",
                  isDark ? "text-paper" : "text-ink",
                )}
              >
                {unit.value}
              </span>
              <span
                className={cn(
                  "text-[9px] font-semibold uppercase tracking-[0.08em]",
                  isDark ? "text-paper/65" : "text-muted",
                )}
              >
                {unit.label}
              </span>
            </span>
          ))}
        </span>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]",
            isDark ? "bg-cobalt text-paper" : "bg-ink text-paper",
          )}
        >
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
          <span>{targetLabel}</span>
        </span>
      </div>

      {/* Piste de progression épurée reliant aujourd'hui à la date du mariage */}
      <div className="relative flex h-3 items-center">
        <span
          aria-hidden
          className={cn(
            "absolute inset-x-0 h-[3px] rounded-full",
            isDark ? "bg-white/20" : "bg-ink/10",
          )}
        />
        <span
          aria-hidden
          className="absolute left-0 h-[3px] rounded-full bg-cobalt transition-[width] duration-700 ease-soft"
          style={{ width: `${pct}%` }}
        />
        <span
          aria-hidden
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-700 ease-soft"
          style={{ left: `${pct}%` }}
        >
          <span className="block h-2.5 w-2.5 rounded-full bg-cobalt ring-4 ring-cobalt/20" />
        </span>
        <span
          aria-hidden
          className={cn(
            "absolute right-0 h-2 w-2 rounded-full",
            isDark ? "bg-paper" : "bg-ink",
          )}
        />
      </div>
    </div>
  );
}
