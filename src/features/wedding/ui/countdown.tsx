"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { remainingUntil, type Remaining } from "../domain/countdown";

const pad = (value: number) => String(value).padStart(2, "0");

/** Compte à rebours au format timecode, dans une pilule. */
export function Countdown({ target }: { readonly target: string }) {
  const t = useTranslations("home.countdown");
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(remainingUntil(target, Date.now()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  if (remaining?.started) return <p className="title-display text-3xl">{t("started")}</p>;

  const units = [
    { value: remaining ? String(remaining.days) : "—", label: t("days") },
    { value: remaining ? pad(remaining.hours) : "—", label: t("hours") },
    { value: remaining ? pad(remaining.minutes) : "—", label: t("minutes") },
    { value: remaining ? pad(remaining.seconds) : "—", label: t("seconds") },
  ];

  return (
    <div className="inline-flex items-center gap-3 rounded-full border-2 border-ink bg-paper px-4 py-2" role="timer" aria-live="off">
      <span className="label-mono hidden text-ink sm:inline">{t("label")}</span>
      <span className="flex items-baseline gap-2 font-mono tabular-nums">
        {units.map((unit) => (
          <span key={unit.label} className="flex items-baseline gap-0.5">
            <span className="text-base font-medium text-ink">{unit.value}</span>
            <span className="text-[10px] text-muted">{unit.label}</span>
          </span>
        ))}
      </span>
    </div>
  );
}
