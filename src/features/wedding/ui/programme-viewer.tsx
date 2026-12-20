"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { city } from "@/config/wedding";
import { SceneLink } from "@/features/journey/ui/scene-link";
import { cn } from "@/shared/lib/cn";
import type { WeddingDay } from "../domain/wedding-day";

const dayImage: Record<WeddingDay["code"], string> = {
  dot: "/media/cards/traditions.jpg",
  mairie: "/media/cards/programme.jpg",
  "eglise-soiree": "/media/cards/rsvp.jpg",
};

const pad = (n: number) => String(n).padStart(2, "0");

function toIcsDate(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00Z`
  );
}

function downloadIcs(day: WeddingDay, title: string, description: string, venueLabel: string) {
  const start = new Date(day.startsAt);
  const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Everafter//Wedding//FR",
    "BEGIN:VEVENT",
    `UID:everafter-day-${day.id}@wedding`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(start)}`,
    `DTEND:${toIcsDate(end)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${city} — ${venueLabel}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `jour-${day.id}-${day.code}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/**
 * Programme compact :
 * — En haut : les 3 cérémonies en ligne.
 * — En dessous : photo nette à gauche, détails mis à jour à droite.
 */
export function ProgrammeViewer({ days }: { readonly days: readonly WeddingDay[] }) {
  const t = useTranslations("programme");
  const tCommon = useTranslations("common");
  const format = useFormatter();
  const [index, setIndex] = useState(0);

  const total = days.length;
  const activeDay = days[index];
  const date = new Date(activeDay.startsAt);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") setIndex((i) => (i + 1) % total);
      if (event.key === "ArrowLeft") setIndex((i) => (i - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  return (
    <div className="soft-shadow w-full max-w-5xl self-center overflow-hidden rounded-2xl bg-paper ring-1 ring-ink/6">
      {/* 1. Les 3 cérémonies alignées sur une seule ligne en haut */}
      <div
        role="tablist"
        aria-label={t("title")}
        className="grid grid-cols-3 divide-x divide-line border-b border-line bg-cream/45"
      >
        {days.map((day, idx) => {
          const active = idx === index;
          const d = new Date(day.startsAt);
          return (
            <button
              key={day.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setIndex(idx)}
              className={cn(
                "relative flex cursor-pointer items-center justify-center gap-2.5 px-2.5 py-3.5 text-left transition-colors sm:gap-3.5 sm:px-5 sm:py-4",
                active ? "bg-paper text-ndop" : "text-muted hover:bg-paper/65 hover:text-ink",
              )}
            >
              {active ? (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2.5px] bg-ndop" />
              ) : null}

              <span
                className={cn(
                  "font-serif text-2xl font-normal leading-none tabular-nums sm:text-3xl",
                  active ? "text-gold" : "text-ink/35",
                )}
              >
                {format.dateTime(d, { day: "2-digit" })}
              </span>

              <span className="flex min-w-0 flex-col gap-0.5">
                <span
                  className={cn(
                    "truncate font-serif text-sm font-medium leading-tight sm:text-lg",
                    active ? "text-ndop" : "text-ink/75",
                  )}
                >
                  {t(`days.${day.code}.title`)}
                </span>
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.12em] text-muted sm:block">
                  {format.dateTime(d, { month: "short" })} · {format.dateTime(d, { hour: "2-digit", minute: "2-digit" })}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* 2. Photo à gauche | Informations à droite */}
      <div className="grid md:grid-cols-[310px_1fr] lg:grid-cols-[340px_1fr]">
        <div
          key={`img-${activeDay.code}`}
          className="relative aspect-[16/10] bg-ndop animate-rise md:aspect-auto md:min-h-[340px]"
        >
          <Image
            src={dayImage[activeDay.code]}
            alt={t(`days.${activeDay.code}.title`)}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 340px"
            className="object-cover object-top"
          />
        </div>

        <article
          key={activeDay.code}
          role="tabpanel"
          className="flex flex-col justify-between gap-6 p-6 animate-rise sm:p-8"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                {format.dateTime(date, { day: "2-digit", month: "long", year: "numeric" })} ·{" "}
                {format.dateTime(date, { hour: "2-digit", minute: "2-digit" })}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                {tCommon("day", { number: activeDay.id })}
              </span>
            </div>

            <h2 className="title-display text-3xl text-ndop sm:text-4xl">
              {t(`days.${activeDay.code}.title`)}
            </h2>

            <p className="max-w-lg text-sm leading-relaxed text-zinc">
              {t(`days.${activeDay.code}.description`)}
            </p>

            <dl className="mt-2 divide-y divide-line border-y border-line text-sm">
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="label-mono">{t("dress")}</dt>
                <dd className="text-right font-medium text-ink">{t(`days.${activeDay.code}.dress`)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="label-mono">{t("venue")}</dt>
                <dd className="text-right font-medium text-ink">{tCommon("toBeConfirmed")}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                downloadIcs(
                  activeDay,
                  t(`days.${activeDay.code}.title`),
                  t(`days.${activeDay.code}.description`),
                  tCommon("toBeConfirmed"),
                )
              }
              className="text-xs font-medium text-zinc underline decoration-line underline-offset-4 transition-colors hover:text-ndop hover:decoration-ndop"
            >
              {t("addToCalendar")}
            </button>

            <SceneLink
              href="/rsvp"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-ndop px-4 text-xs font-medium text-white transition-colors hover:bg-cobalt"
            >
              <span>{tCommon("confirmPresence")}</span>
              <span aria-hidden>→</span>
            </SceneLink>
          </div>
        </article>
      </div>
    </div>
  );
}
