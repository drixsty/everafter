"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";

const chapterKeys = ["rencontre", "voyage", "demande", "aujourdhui"] as const;
type ChapterKey = (typeof chapterKeys)[number];

const chapterImage: Record<ChapterKey, string> = {
  rencontre: "/media/cards/programme.jpg",
  voyage: "/media/cards/voyage.jpg",
  demande: "/media/cards/rsvp.jpg",
  aujourdhui: "/media/cards/traditions.jpg",
};

/**
 * Timeline verticale pointillée à gauche (horizontale compacte sur mobile)
 * + récit et triptyque photo directement sur le fond, sans cadre blanc.
 */
export function StoryViewer() {
  const t = useTranslations("story");
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const total = chapterKeys.length;
  const current = chapterKeys[index];
  const prevIdx = (index - 1 + total) % total;
  const nextIdx = (index + 1) % total;
  const progressPct = (index / (total - 1)) * 100;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        setIndex((i) => (i - 1 + total) % total);
      }
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        setIndex((i) => (i + 1) % total);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  const onTouchStart = (event: TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 42) {
      setIndex((i) => (delta < 0 ? (i + 1) % total : (i - 1 + total) % total));
    }
    touchStartX.current = null;
  };

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="grid w-full items-center gap-6 md:grid-cols-[176px_1fr] md:gap-8 lg:grid-cols-[204px_1fr] lg:gap-12"
    >
      {/* ─── Timeline horizontale compacte (mobile uniquement) ─── */}
      <div className="relative mx-3 flex items-center justify-between pt-8 md:hidden">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-[21px] border-t border-dashed border-ink/25"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[20px] left-0 h-[2px] rounded-full bg-cobalt transition-all duration-500 ease-soft"
          style={{ width: `${progressPct}%` }}
        />
        {chapterKeys.map((key, idx) => {
          const active = idx === index;
          const passed = idx < index;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setIndex(idx)}
              aria-current={active ? "step" : undefined}
              className="relative z-10 flex min-h-11 min-w-11 cursor-pointer items-center justify-center"
            >
              <span
                className={cn(
                  "absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold tabular-nums transition-colors",
                  active ? "text-cobalt" : "text-muted",
                )}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span
                className={cn(
                  "block rounded-full transition-all duration-300",
                  active
                    ? "h-3 w-3 bg-cobalt ring-4 ring-cobalt/20"
                    : passed
                      ? "h-2.5 w-2.5 bg-ink"
                      : "h-2.5 w-2.5 bg-paper ring-2 ring-ink/30",
                )}
              />
            </button>
          );
        })}
      </div>

      {/* ─── Timeline verticale pointillée (desktop) ─── */}
      <nav
        aria-label={t("chaptersLabel")}
        className="relative hidden flex-col justify-between gap-8 py-3 md:flex lg:gap-9"
      >
        {/* Droite verticale pointillée centrée sur les points (dot center: 8px) */}
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-6 left-[7.5px] top-6 border-l border-dashed border-ink/25"
        />
        {/* Segment actif vertical */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-[7px] top-6 w-[2px] rounded-full bg-cobalt transition-all duration-500 ease-soft"
          style={{ height: `calc((100% - 3rem) * ${progressPct / 100})` }}
        />

        {chapterKeys.map((key, idx) => {
          const active = idx === index;
          const passed = idx < index;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setIndex(idx)}
              aria-current={active ? "step" : undefined}
              className="group relative z-10 flex cursor-pointer items-center gap-4 text-left focus-visible:outline-offset-4"
            >
              <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
                <span
                  className={cn(
                    "block rounded-full transition-all duration-300 ease-soft",
                    active
                      ? "h-3.5 w-3.5 bg-cobalt ring-4 ring-cobalt/20"
                      : passed
                        ? "h-2.5 w-2.5 bg-ink group-hover:scale-125"
                        : "h-2.5 w-2.5 bg-paper ring-2 ring-ink/30 group-hover:scale-125 group-hover:ring-cobalt",
                  )}
                />
              </span>

              <span
                className={cn(
                  "flex flex-col leading-tight transition-all duration-300 ease-soft",
                  active ? "opacity-100" : "opacity-55 group-hover:opacity-100",
                )}
              >
                <span
                  className={cn(
                    "font-bold leading-none tracking-[-0.04em] tabular-nums transition-colors",
                    active ? "text-3xl text-cobalt lg:text-[2.15rem]" : "text-lg text-muted lg:text-xl",
                  )}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "mt-1 text-[10px] font-medium uppercase tracking-[0.09em]",
                    active ? "text-ink" : "text-muted",
                  )}
                >
                  {t(`chapters.${key}.short`)}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* ─── Droite : récit compact + triptyque photo entier (visages cadrés) ─── */}
      <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
        <article
          key={current}
          className="flex flex-col items-center gap-2 text-center animate-rise md:items-start md:text-left"
        >
          <p className="max-w-2xl text-sm leading-relaxed text-zinc sm:text-[15px]">
            {t(`chapters.${current}.body`)}
          </p>

          <blockquote className="text-sm font-medium italic text-cobalt sm:text-[15px]">
            « {t(`chapters.${current}.quote`)} »
          </blockquote>
        </article>

        {/* Triptyque photo calibré pour rester entièrement visible sans scroll */}
        <div className="grid w-full items-end gap-3 sm:grid-cols-[1fr_1.8fr_1fr] sm:gap-4 lg:gap-5">
          <button
            type="button"
            onClick={() => setIndex(prevIdx)}
            aria-label={t(`chapters.${chapterKeys[prevIdx]}.title`)}
            className="group soft-shadow relative hidden h-[min(25dvh,184px)] cursor-pointer overflow-hidden rounded-[18px] bg-ecru sm:block lg:h-[min(27dvh,200px)]"
          >
            <Image
              src={chapterImage[chapterKeys[prevIdx]]}
              alt={t(`chapters.${chapterKeys[prevIdx]}.title`)}
              fill
              sizes="22vw"
              className="object-cover object-center grayscale transition-all duration-500 ease-soft group-hover:scale-[1.04] group-hover:grayscale-0"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-midnight/55 via-midnight/10 to-transparent transition-opacity group-hover:opacity-60" />
            <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-ink/75 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.08em] text-paper backdrop-blur-sm">
              <span>← {String(prevIdx + 1).padStart(2, "0")}</span>
              <span className="hidden xl:inline">{t(`chapters.${chapterKeys[prevIdx]}.short`)}</span>
            </span>
          </button>

          <div
            key={`photo-${current}`}
            className="card-shadow relative h-[min(36dvh,276px)] min-h-[210px] overflow-hidden rounded-[20px] bg-ink animate-unfold lg:h-[min(38dvh,296px)]"
          >
            <Image
              src={chapterImage[current]}
              alt={t(`chapters.${current}.title`)}
              fill
              priority
              sizes="(max-width: 640px) 95vw, 45vw"
              className="object-cover object-[50%_58%]"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-midnight/30 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-3 flex items-center justify-between px-3 sm:hidden">
              <button
                type="button"
                onClick={() => setIndex(prevIdx)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-paper/92 text-sm text-ink shadow-md active:scale-95"
                aria-label={t("prev")}
              >
                ←
              </button>
              <span className="rounded-full bg-ink/70 px-3 py-1 text-[10px] font-medium text-paper backdrop-blur-sm">
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => setIndex(nextIdx)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-paper/92 text-sm text-ink shadow-md active:scale-95"
                aria-label={t("next")}
              >
                →
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIndex(nextIdx)}
            aria-label={t(`chapters.${chapterKeys[nextIdx]}.title`)}
            className="group soft-shadow relative hidden h-[min(25dvh,184px)] cursor-pointer overflow-hidden rounded-[18px] bg-ecru sm:block lg:h-[min(27dvh,200px)]"
          >
            <Image
              src={chapterImage[chapterKeys[nextIdx]]}
              alt={t(`chapters.${chapterKeys[nextIdx]}.title`)}
              fill
              sizes="22vw"
              className="object-cover object-center grayscale transition-all duration-500 ease-soft group-hover:scale-[1.04] group-hover:grayscale-0"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-midnight/55 via-midnight/10 to-transparent transition-opacity group-hover:opacity-60" />
            <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-full bg-ink/75 px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.08em] text-paper backdrop-blur-sm">
              <span className="hidden xl:inline">{t(`chapters.${chapterKeys[nextIdx]}.short`)}</span>
              <span>{String(nextIdx + 1).padStart(2, "0")} →</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
