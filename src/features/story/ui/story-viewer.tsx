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
 * Timeline droite pointillée mobile-first (sans questions) :
 * — Segment actif animé sur la droite horizontale.
 * — Swipe tactile sur mobile, flèches clavier ← / → sur ordinateur.
 * — Triptyque photo (N&B gauche | couleur centre | N&B droite).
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
      if (event.key === "ArrowLeft") setIndex((i) => (i - 1 + total) % total);
      if (event.key === "ArrowRight") setIndex((i) => (i + 1) % total);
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
      className="flex w-full flex-col items-center gap-5 sm:gap-7"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ─── Ligne horizontale droite pointillée avec progression active ─── */}
      <div className="relative w-full max-w-4xl pt-12 sm:pt-14">
        <div className="relative mx-4 flex items-center justify-between sm:mx-10">
          {/* Droite pointillée de fond */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-dashed border-ink/30"
          />
          {/* Segment parcouru */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-ndop transition-all duration-500 ease-soft"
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
                className="group relative z-10 flex min-h-11 min-w-11 cursor-pointer items-center justify-center focus-visible:outline-offset-4"
              >
                <span
                  className={cn(
                    "absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center whitespace-nowrap transition-all duration-300 ease-soft",
                    active ? "scale-100" : "scale-90 opacity-60 group-hover:opacity-100",
                  )}
                >
                  <span
                    className={cn(
                      "font-serif leading-none transition-colors",
                      active ? "text-4xl font-medium text-gold sm:text-5xl" : "text-xl text-muted sm:text-3xl",
                    )}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "mt-1 font-mono text-[8px] uppercase tracking-[0.12em] sm:text-[10px]",
                      active ? "font-medium text-ndop" : "text-muted",
                    )}
                  >
                    {t(`chapters.${key}.short`)}
                  </span>
                </span>

                <span
                  className={cn(
                    "block rounded-full transition-all duration-300 ease-soft",
                    active
                      ? "h-3.5 w-3.5 bg-ndop ring-4 ring-gold/30"
                      : passed
                        ? "h-2.5 w-2.5 bg-ndop"
                        : "h-2.5 w-2.5 bg-paper ring-2 ring-ink/40 group-hover:scale-125 group-hover:ring-ndop",
                  )}
                />

                {active ? (
                  <span
                    aria-hidden
                    className="absolute left-1/2 top-8 h-5 w-px -translate-x-1/2 bg-gold/60"
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Récit centré */}
        <article
          key={current}
          className="mx-auto mt-5 flex max-w-xl flex-col items-center gap-2 px-4 text-center animate-rise sm:mt-6"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            {t(`chapters.${current}.date`)}
          </span>
          <h2 className="title-display text-3xl text-gold sm:text-4xl">
            {t(`chapters.${current}.title`)}
          </h2>
          <p className="text-[14px] leading-relaxed text-zinc sm:text-[15px]">
            {t(`chapters.${current}.body`)}
          </p>
          <blockquote className="font-serif text-lg italic text-ndop">
            « {t(`chapters.${current}.quote`)} »
          </blockquote>
        </article>
      </div>

      {/* ─── Triptyque photo tactile widescreen ─── */}
      <div className="grid w-full max-w-6xl items-end gap-4 px-2 sm:grid-cols-[1fr_1.75fr_1fr] sm:gap-6 lg:gap-8">
        <button
          type="button"
          onClick={() => setIndex(prevIdx)}
          aria-label={t(`chapters.${chapterKeys[prevIdx]}.title`)}
          className="group soft-shadow relative hidden h-[min(28dvh,200px)] overflow-hidden rounded-2xl bg-ecru sm:block lg:h-[min(30dvh,228px)]"
        >
          <Image
            src={chapterImage[chapterKeys[prevIdx]]}
            alt={t(`chapters.${chapterKeys[prevIdx]}.title`)}
            fill
            sizes="25vw"
            className="object-cover object-top grayscale transition-all duration-500 ease-soft group-hover:scale-[1.04] group-hover:grayscale-0"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/10 to-transparent transition-opacity group-hover:opacity-60" />
          <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-ink/70 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white backdrop-blur-sm">
            <span>← {String(prevIdx + 1).padStart(2, "0")}</span>
            <span className="hidden lg:inline">{t(`chapters.${chapterKeys[prevIdx]}.short`)}</span>
          </span>
        </button>

        <div
          key={`photo-${current}`}
          className="card-shadow relative h-[min(38dvh,284px)] min-h-[208px] overflow-hidden rounded-2xl bg-ndop animate-unfold lg:h-[min(42dvh,336px)]"
        >
          <Image
            src={chapterImage[current]}
            alt={t(`chapters.${current}.title`)}
            fill
            priority
            sizes="(max-width: 640px) 95vw, 50vw"
            className="object-cover object-top"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-midnight/35 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-between px-3 sm:hidden">
            <button
              type="button"
              onClick={() => setIndex(prevIdx)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-paper/92 text-sm text-ndop shadow-md active:scale-95"
              aria-label={t("prev")}
            >
              ←
            </button>
            <span className="rounded-full bg-ink/60 px-3 py-1 font-mono text-[10px] text-white backdrop-blur-sm">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setIndex(nextIdx)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-paper/92 text-sm text-ndop shadow-md active:scale-95"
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
          className="group soft-shadow relative hidden h-[min(28dvh,200px)] overflow-hidden rounded-2xl bg-ecru sm:block lg:h-[min(30dvh,228px)]"
        >
          <Image
            src={chapterImage[chapterKeys[nextIdx]]}
            alt={t(`chapters.${chapterKeys[nextIdx]}.title`)}
            fill
            sizes="25vw"
            className="object-cover object-top grayscale transition-all duration-500 ease-soft group-hover:scale-[1.04] group-hover:grayscale-0"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/10 to-transparent transition-opacity group-hover:opacity-60" />
          <span className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-ink/70 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-white backdrop-blur-sm">
            <span className="hidden lg:inline">{t(`chapters.${chapterKeys[nextIdx]}.short`)}</span>
            <span>{String(nextIdx + 1).padStart(2, "0")} →</span>
          </span>
        </button>
      </div>
    </div>
  );
}
