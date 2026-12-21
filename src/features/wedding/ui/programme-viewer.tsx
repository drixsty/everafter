"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { SceneLink } from "@/features/journey/ui/scene-link";
import { cn } from "@/shared/lib/cn";
import type { WeddingDay } from "../domain/wedding-day";
import type { LocalizedWeddingDay } from "../domain/wedding-schema";
import { useWedding } from "./wedding-provider";

const dayImage: Record<WeddingDay["code"], string> = {
  dot: "/media/cards/traditions.jpg",
  mairie: "/media/cards/programme.jpg",
  "eglise-soiree": "/media/cards/rsvp.jpg",
};

const isLocalizedDay = (day: WeddingDay | LocalizedWeddingDay): day is LocalizedWeddingDay =>
  "venue" in day && "title" in day;

/**
 * Programme :
 * — Gauche : même timeline verticale pointillée que /histoire (horizontale sur mobile).
 * — Droite : éventail panoramique des 3 cartes verticales superposées (comme la référence).
 */
export function ProgrammeViewer({
  days,
}: {
  readonly days: readonly (WeddingDay | LocalizedWeddingDay)[];
}) {
  const t = useTranslations("programme");
  const tCommon = useTranslations("common");
  const { city } = useWedding();
  const format = useFormatter();
  const [index, setIndex] = useState(1 < days.length ? 1 : 0);
  const touchStartX = useRef<number | null>(null);

  const total = days.length;
  const progressPct = total > 1 ? (index / (total - 1)) * 100 : 100;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        setIndex((i) => (i + 1) % total);
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        setIndex((i) => (i - 1 + total) % total);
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

  /** Position relative de chaque carte dans l'éventail (-1 gauche, 0 centre, +1 droite). */
  const slotOf = (idx: number) => {
    if (idx === index) return 0;
    const next = (index + 1) % total;
    return idx === next ? 1 : -1;
  };

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="grid w-full items-center gap-6 md:grid-cols-[200px_1fr] md:gap-8 lg:grid-cols-[224px_1fr] lg:gap-10"
    >
      {/* ─── Timeline horizontale compacte (mobile uniquement) ─── */}
      <div className="relative mx-4 flex items-center justify-between pt-8 md:hidden">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-[21px] border-t border-dashed border-ink/25"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[20px] left-0 h-[2px] rounded-full bg-cobalt transition-all duration-500 ease-soft"
          style={{ width: `${progressPct}%` }}
        />
        {days.map((day, idx) => {
          const active = idx === index;
          const passed = idx < index;
          return (
            <button
              key={day.id}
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

      {/* ─── Timeline verticale pointillée (desktop — identique à /histoire) ─── */}
      <nav
        aria-label={t("title")}
        className="relative hidden flex-col justify-between gap-10 py-3 md:flex lg:gap-12"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-6 left-[7.5px] top-6 border-l border-dashed border-ink/25"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute left-[7px] top-6 w-[2px] rounded-full bg-cobalt transition-all duration-500 ease-soft"
          style={{ height: `calc((100% - 3rem) * ${progressPct / 100})` }}
        />

        {days.map((day, idx) => {
          const active = idx === index;
          const passed = idx < index;
          return (
            <button
              key={day.id}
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
                  {(isLocalizedDay(day) && day.title) || t(`days.${day.code}.title`)}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* ─── Droite : éventail panoramique plein bord sur mobile (hors padding de page) ─── */}
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative -mx-5 flex min-h-[480px] w-[calc(100%+2.5rem)] items-center justify-center overflow-x-clip py-3 sm:mx-auto sm:h-[312px] sm:min-h-0 sm:w-full sm:max-w-4xl sm:overflow-visible sm:py-0"
      >
        {days.map((day, idx) => {
          const slot = slotOf(idx);
          const isActive = slot === 0;
          const date = new Date(day.startsAt);
          const title = (isLocalizedDay(day) && day.title) || t(`days.${day.code}.title`);
          const description = (isLocalizedDay(day) && day.description) || t(`days.${day.code}.description`);
          const venue = (isLocalizedDay(day) && day.venue) || city;
          const address = isLocalizedDay(day) ? day.address : "";
          const dress = (isLocalizedDay(day) && day.dress) || t(`days.${day.code}.dress`);
          const confirmed = isLocalizedDay(day) ? day.confirmed : false;
          const imageSrc = (isLocalizedDay(day) && day.image) || dayImage[day.code];

          const fanTransform = isActive
            ? "translate(-50%, -50%) translateX(0px) scale(1)"
            : slot === -1
              ? "translate(-50%, -50%) translateX(-170px) scale(0.84)"
              : "translate(-50%, -50%) translateX(170px) scale(0.84)";

          return (
            <article
              key={day.id}
              onClick={() => {
                if (!isActive) setIndex(idx);
              }}
              aria-hidden={!isActive}
              style={{
                transform: fanTransform,
                zIndex: isActive ? 20 : 10,
              }}
              className={cn(
                "absolute left-1/2 top-1/2 flex w-[min(74vw,290px)] flex-col overflow-hidden rounded-[24px] bg-paper ring-1 ring-ink/8 transition-all duration-500 ease-soft sm:min-h-[280px] sm:w-[480px] sm:flex-row",
                isActive
                  ? "opacity-100 shadow-[0_24px_56px_-18px_rgba(15,61,58,0.24)]"
                  : "cursor-pointer opacity-65 shadow-[0_14px_32px_-16px_rgba(15,61,58,0.18)] hover:opacity-95 sm:opacity-[0.78]",
              )}
            >
              {/* Image à gauche (bandeau compact au-dessus sur mobile) */}
              <div className="relative aspect-[16/8.5] w-full shrink-0 overflow-hidden bg-ecru sm:aspect-auto sm:min-h-[280px] sm:w-44 sm:self-stretch">
                <Image
                  src={imageSrc}
                  alt={title}
                  fill
                  priority={isActive}
                  sizes="(max-width: 640px) 340px, 190px"
                  className={cn(
                    "object-cover object-top transition-all duration-500 ease-soft",
                    !isActive && "grayscale-[20%]",
                  )}
                />
              </div>

              {/* Contenu à droite */}
              <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-4 text-left sm:gap-3 sm:p-5">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-lg font-bold tracking-[-0.025em] text-ink sm:text-xl">
                    {title}
                  </h2>
                  <p className="text-[11px] font-medium text-muted">
                    {address ? `${venue} · ${address}` : venue}
                    {confirmed ? "" : ` · ${tCommon("toBeConfirmed")}`}
                  </p>
                </div>

                <p className="line-clamp-3 text-xs leading-relaxed text-zinc">
                  {description}
                </p>

                {/* Bandeau 3 colonnes façon fiche voyage (valeurs cobalt) */}
                <dl className="grid grid-cols-3 gap-2 border-y border-line py-2 sm:py-2.5">
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[10px] font-medium text-muted">
                      {tCommon("day", { number: day.id })}
                    </dt>
                    <dd className="text-xs font-semibold tabular-nums text-cobalt">
                      {format.dateTime(date, { day: "2-digit", month: "short" })}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[10px] font-medium text-muted">{t("time")}</dt>
                    <dd className="text-xs font-semibold tabular-nums text-cobalt">
                      {format.dateTime(date, { hour: "2-digit", minute: "2-digit" })}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[10px] font-medium text-muted">{t("venue")}</dt>
                    <dd className="truncate text-xs font-semibold text-cobalt">
                      {venue}
                    </dd>
                  </div>
                </dl>

                {/* Tenue + actions */}
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-medium text-muted">{t("dress")}</span>
                  <span className="truncate text-xs font-medium text-ink">
                    {dress}
                  </span>
                </div>

                <div className="mt-auto pt-1">
                  <SceneLink
                    href="/rsvp"
                    tabIndex={isActive ? 0 : -1}
                    onClick={(event) => event.stopPropagation()}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-cobalt px-5 text-xs font-semibold text-paper shadow-[0_8px_20px_-6px_rgba(15,61,58,0.45)] transition-colors hover:bg-ink"
                  >
                    <span>{tCommon("confirmPresence")}</span>
                    <span aria-hidden>→</span>
                  </SceneLink>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
