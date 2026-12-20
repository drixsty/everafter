"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { MonoLabel } from "@/shared/ui/mono-label";
import { remainingUntil, type Remaining } from "../domain/countdown";

const pad = (value: number) => String(value).padStart(2, "0");

/** Compte à rebours au format timecode Studio : 000 · 00 · 00 · 00. */
export function Countdown({ target }: { readonly target: string }) {
  const t = useTranslations("home.countdown");
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(remainingUntil(target, Date.now()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  if (remaining?.started) return <p className="title-display text-4xl">{t("started")}</p>;

  const units = [
    { value: remaining ? String(remaining.days) : "—", label: t("days") },
    { value: remaining ? pad(remaining.hours) : "—", label: t("hours") },
    { value: remaining ? pad(remaining.minutes) : "—", label: t("minutes") },
    { value: remaining ? pad(remaining.seconds) : "—", label: t("seconds") },
  ];

  return (
    <div className="flex flex-col gap-3">
      <MonoLabel>{t("label")}</MonoLabel>
      <div className="flex items-baseline gap-4 font-mono tabular-nums" role="timer" aria-live="off">
        {units.map((unit) => (
          <span key={unit.label} className="flex items-baseline gap-1">
            <span className="text-3xl text-ink sm:text-4xl">{unit.value}</span>
            <span className="text-xs text-muted">{unit.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
