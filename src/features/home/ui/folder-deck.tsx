"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { useWedding } from "@/features/wedding/ui/wedding-provider";
import { roles } from "@/features/journey/domain/roles";
import { type SceneKey } from "@/features/journey/domain/scenes";
import { sceneImage } from "@/features/journey/ui/scene-color";
import { SceneLink } from "@/features/journey/ui/scene-link";
import { Countdown } from "@/features/wedding/ui/countdown";
import { cn } from "@/shared/lib/cn";
import { RoleCard } from "./role-card";

/**
 * Expérience d'accueil unifiée en timeline de film :
 * — Fermé : dossier en lin indigo scellé, seul au centre (inclinable en 3D sur desktop).
 * — Ouvert : prénoms → barre timeline vers le JJ → tiges verticales de raccordement
 *   → les 5 cartes de navigation alignées sous la piste (carrousel tactile sur mobile).
 */
export function FolderDeck() {
  const t = useTranslations("home");
  const tCommon = useTranslations("common");
  const { couple, city, startsAt, monthBadge, saveTheDateVideo } = useWedding();
  const [open, setOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [hoveredScene, setHoveredScene] = useState<SceneKey | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const folderRef = useRef<HTMLButtonElement>(null);
  const middle = (roles.length - 1) / 2;

  const ambientSrc = hoveredScene ? sceneImage[hoveredScene] : null;

  const onFolderMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse" || !folderRef.current) return;
    const rect = folderRef.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    folderRef.current.style.setProperty("--frx", `${(-py * 10).toFixed(2)}deg`);
    folderRef.current.style.setProperty("--fry", `${(px * 12).toFixed(2)}deg`);
    folderRef.current.style.setProperty("--glx", `${((px + 0.5) * 100).toFixed(1)}%`);
    folderRef.current.style.setProperty("--gly", `${((py + 0.5) * 100).toFixed(1)}%`);
  };

  const onFolderLeave = () => {
    if (!folderRef.current) return;
    folderRef.current.style.removeProperty("--frx");
    folderRef.current.style.removeProperty("--fry");
    folderRef.current.style.removeProperty("--glx");
    folderRef.current.style.removeProperty("--gly");
  };

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let closest = 0;
    let best = Number.POSITIVE_INFINITY;
    Array.from(el.children).forEach((child, idx) => {
      const node = child as HTMLElement;
      const dist = Math.abs(node.offsetLeft + node.offsetWidth / 2 - center);
      if (dist < best) {
        best = dist;
        closest = idx;
      }
    });
    setActiveSlide(closest);
  };

  const scrollToSlide = (idx: number) => {
    const el = scrollerRef.current;
    const target = el?.children[idx] as HTMLElement | undefined;
    target?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    setActiveSlide(idx);
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Vidéo save the date en fond continu, retournée de 90° car enregistrée en vertical (1080×1920) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden bg-midnight"
      >
        <video
          src={saveTheDateVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute left-1/2 top-1/2 h-[100vw] w-[100dvh] max-w-none -translate-x-1/2 -translate-y-1/2 -rotate-90 object-cover"
        />
        <div
          className={cn(
            "absolute inset-0 transition-all duration-700 ease-soft",
            open ? "bg-cream/38 backdrop-blur-[2px]" : "bg-midnight/18",
          )}
        />
      </div>

      {/* Fond photo ambiant réactif au survol d'une carte sur desktop */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 hidden transition-opacity duration-700 ease-soft lg:block",
          open && ambientSrc ? "opacity-[0.10]" : "opacity-0",
        )}
      >
        {ambientSrc ? (
          <Image src={ambientSrc} alt="" fill unoptimized sizes="100vw" className="scale-110 object-cover blur-2xl" />
        ) : null}
      </div>

      {/* ─── État 1 : dossier sculpté seul au centre ─── */}
      <div
        className={cn(
          "relative z-10 [perspective:1200px] transition-all duration-700 ease-soft",
          open ? "pointer-events-none scale-105 opacity-0 blur-sm" : "animate-breathe opacity-100",
        )}
      >
        <button
          ref={folderRef}
          type="button"
          onClick={() => setOpen(true)}
          onPointerMove={onFolderMove}
          onPointerLeave={onFolderLeave}
          aria-expanded={open}
          aria-label={t("openFolder")}
          className="group relative flex h-[268px] w-[min(86vw,340px)] cursor-pointer flex-col items-center justify-end transition-transform duration-300 ease-soft [transform:rotateX(var(--frx,0deg))_rotateY(var(--fry,0deg))] active:scale-[0.98] sm:h-[312px] sm:w-[416px] lg:h-[348px] lg:w-[468px]"
        >
          <span
            aria-hidden
            className="absolute left-8 top-0 flex h-8 items-center rounded-t-xl bg-midnight/60 px-5 text-xs font-semibold tracking-[0.12em] text-paper/85 backdrop-blur-md transition-colors duration-500 ease-soft group-hover:bg-midnight lg:h-9"
          >
            {couple.initials}
          </span>
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 top-7 rounded-[24px] bg-midnight/55 backdrop-blur-md transition-colors duration-500 ease-soft group-hover:bg-midnight lg:top-8"
          />

          <span aria-hidden className="pointer-events-none absolute inset-x-6 bottom-16 top-2 opacity-80 transition-opacity duration-500 group-hover:opacity-100 sm:inset-x-8">
            <span className="absolute inset-x-8 bottom-0 top-4 -rotate-3 rounded-2xl bg-ecru/90 shadow-md transition-transform duration-500 ease-soft group-hover:-translate-y-6 group-hover:-rotate-6" />
            <span className="absolute inset-x-6 bottom-0 top-1.5 rotate-2 overflow-hidden rounded-2xl bg-paper shadow-md transition-transform duration-500 ease-soft group-hover:-translate-y-9 group-hover:rotate-5">
              <Image src="/media/cards/traditions.jpg" alt="" fill priority sizes="300px" className="object-cover object-top" />
            </span>
            <span className="absolute inset-x-4 bottom-0 top-5 rounded-2xl bg-paper/90 shadow-sm transition-transform duration-500 ease-soft group-hover:-translate-y-4" />
          </span>

          <span className="folio-shadow relative z-10 flex h-[212px] w-full flex-col items-center justify-center overflow-hidden rounded-[24px] border border-white/15 bg-gradient-to-br from-cobalt/45 via-ndop/60 to-midnight/68 text-paper backdrop-blur-md transition-all duration-500 ease-soft group-hover:translate-y-1 group-hover:from-cobalt/88 group-hover:via-ndop/92 group-hover:to-midnight sm:h-[248px] lg:h-[276px]">
            <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="folio-ndop" width="44" height="44" patternUnits="userSpaceOnUse">
                  <path d="M22 4 L40 22 L22 40 L4 22 Z" fill="none" stroke="#f0e2d8" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#folio-ndop)" />
            </svg>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(320px circle at var(--glx, 50%) var(--gly, 40%), rgba(240,226,216,0.2), transparent 65%)",
              }}
            />
            <span
              aria-hidden
              className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-gold/70 to-transparent"
            />
            <span className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-cobalt text-paper shadow-[0_12px_28px_rgba(15,61,58,0.42),inset_0_1px_1px_rgba(255,255,255,0.35)] transition-transform duration-500 ease-soft group-hover:scale-105 sm:h-24 sm:w-24 lg:h-28 lg:w-28">
              <span className="text-xl font-bold tracking-[-0.02em] sm:text-2xl lg:text-3xl">
                {couple.initials}
              </span>
            </span>
            <span className="absolute bottom-5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-paper/85 transition-colors group-hover:text-paper lg:bottom-6">
              <span>{t("openFolder")}</span>
              <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </span>
        </button>
      </div>

      {/* ─── État 2 : header éditorial + fil tendu + 4 badges suspendus compacts ─── */}
      <div
        aria-hidden={!open}
        className={cn(
          "absolute inset-0 z-20 flex h-dvh w-full flex-col items-center justify-between overflow-hidden px-0 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] transition-all duration-700 ease-soft md:px-8 md:py-5 lg:px-12 lg:py-6",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none translate-y-5 opacity-0",
        )}
      >
        {/* En-tête asymétrique : noms à gauche, décompte à droite */}
        <div
          className={cn(
            "flex w-full shrink-0 flex-col items-center gap-2.5 px-4 text-center transition-all duration-600 ease-soft md:max-w-[1120px] md:flex-row md:items-end md:justify-between md:px-0 md:text-left",
            open ? "translate-y-0 opacity-100 delay-75" : "translate-y-3 opacity-0",
          )}
        >
          <div className="flex flex-col items-center gap-1 md:items-start">
            <span className="inline-flex items-center gap-2 rounded-full bg-paper/85 px-3 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-zinc shadow-sm ring-1 ring-ink/8 backdrop-blur-md">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
              <span>{city} · {monthBadge}</span>
            </span>

            <h1 className="title-display flex flex-wrap items-center justify-center gap-x-2 text-3xl leading-[0.98] sm:text-4xl md:justify-start lg:text-[3rem]">
              <span className="text-ink drop-shadow-[0_1px_12px_rgba(255,255,255,0.75)]">{couple.first}</span>
              <span className="text-cobalt drop-shadow-[0_1px_12px_rgba(255,255,255,0.75)]">
                &amp; {couple.second}
              </span>
            </h1>
          </div>

          <Countdown target={startsAt} tone="light" className="md:max-w-[372px] lg:max-w-[408px]" />
        </div>

        {/* Fil tendu courbe dégradé + 4 cartes badges alignées exactement sur la courbe (desktop) */}
        <div className="relative flex w-full shrink-0 flex-col items-center justify-center md:max-w-[1120px]">
          <svg
            aria-hidden
            viewBox="0 0 1200 32"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -inset-x-6 top-0 hidden h-8 w-[calc(100%+3rem)] md:block"
          >
            <defs>
              <linearGradient id="home-wire-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0f3d3a" stopOpacity="0" />
                <stop offset="10%" stopColor="#0f3d3a" stopOpacity="0.28" />
                <stop offset="90%" stopColor="#0f3d3a" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#0f3d3a" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 4 Q600 32 1200 4" fill="none" stroke="url(#home-wire-gradient)" strokeWidth="1.35" />
          </svg>

          <div
            ref={scrollerRef}
            onScroll={handleScroll}
            onPointerLeave={() => setHoveredScene(null)}
            className="group/deck no-scrollbar flex w-full snap-x snap-mandatory items-start gap-4 overflow-x-auto px-[13vw] py-2 sm:px-[27vw] md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-2 md:pb-2 md:pt-[6px] lg:gap-7"
          >
            {roles.map((role, index) => (
              <RoleCard
                key={role.id}
                role={role}
                offset={index - middle}
                order={index}
                open={open}
                onHoverScene={setHoveredScene}
              />
            ))}
          </div>

          {/* Indicateurs de pagination mobile */}
          <div className="mt-2 flex items-center gap-1.5 md:hidden" role="tablist" aria-label={t("openFolder")}>
            {roles.map((role, index) => (
              <button
                key={role.id}
                type="button"
                role="tab"
                tabIndex={open ? 0 : -1}
                aria-selected={activeSlide === index}
                aria-label={`${index + 1}`}
                onClick={() => scrollToSlide(index)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  activeSlide === index ? "w-6 bg-cobalt" : "w-1.5 bg-ink/25",
                )}
              />
            ))}
          </div>
        </div>

        {/* Actions basses minimalistes (toujours entièrement visibles dans le viewport) */}
        <div
          className={cn(
            "flex w-full max-w-md shrink-0 flex-wrap items-center justify-center gap-2.5 px-4 transition-all duration-600 ease-soft md:w-full md:max-w-[1120px] md:justify-between md:px-0",
            open ? "translate-y-0 opacity-100 delay-200" : "translate-y-2 opacity-0",
          )}
        >
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              setHoveredScene(null);
              setOpen(false);
            }}
            className="inline-flex min-h-9 cursor-pointer items-center rounded-full bg-paper/90 px-5 text-xs font-medium text-zinc shadow-sm ring-1 ring-ink/10 backdrop-blur-md transition-colors hover:bg-paper hover:text-ink"
          >
            {t("closeFolder")}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <SceneLink
              href="/histoire"
              tabIndex={open ? 0 : -1}
              className="group inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-paper/92 px-5 text-xs font-medium text-ink shadow-sm ring-1 ring-ink/10 backdrop-blur-md transition-colors hover:bg-paper"
            >
              <span>{t("startJourney")}</span>
              <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </SceneLink>
            <SceneLink
              href="/rsvp"
              tabIndex={open ? 0 : -1}
              className="group inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-cobalt px-6 text-xs font-semibold text-paper shadow-[0_10px_28px_-8px_rgba(15,61,58,0.65)] transition-colors hover:bg-ink active:scale-[0.98]"
            >
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-paper/90" />
              <span>{tCommon("confirmPresence")}</span>
              <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </SceneLink>
          </div>
        </div>
      </div>
    </div>
  );
}
