"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { city, couple, weddingStartsAt } from "@/config/wedding";
import { roles } from "@/features/journey/domain/roles";
import { sceneOf, type SceneKey } from "@/features/journey/domain/scenes";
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
      <div aria-hidden className="pointer-events-none fixed inset-8 hidden rounded-[32px] border border-ndop/6 lg:block" />

      {/* Fond photo ambiant réactif au survol d'une carte sur desktop */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none fixed inset-0 hidden transition-opacity duration-700 ease-soft lg:block",
          open && ambientSrc ? "opacity-[0.14]" : "opacity-0",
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
            className="absolute left-8 top-0 flex h-8 items-center rounded-t-xl bg-midnight px-5 font-serif text-sm tracking-[0.14em] text-champagne/90 lg:h-9"
          >
            {couple.initials}
          </span>
          <span aria-hidden className="absolute inset-x-0 bottom-0 top-7 rounded-[26px] bg-midnight lg:top-8" />

          <span aria-hidden className="pointer-events-none absolute inset-x-6 bottom-16 top-2 sm:inset-x-8">
            <span className="absolute inset-x-8 bottom-0 top-4 -rotate-3 rounded-xl bg-ecru shadow-md transition-transform duration-500 ease-soft group-hover:-translate-y-6 group-hover:-rotate-6" />
            <span className="absolute inset-x-6 bottom-0 top-1.5 rotate-2 overflow-hidden rounded-xl bg-paper shadow-md transition-transform duration-500 ease-soft group-hover:-translate-y-9 group-hover:rotate-5">
              <Image src="/media/cards/traditions.jpg" alt="" fill priority sizes="300px" className="object-cover object-top" />
            </span>
            <span className="absolute inset-x-4 bottom-0 top-5 rounded-xl bg-paper shadow-sm transition-transform duration-500 ease-soft group-hover:-translate-y-4" />
          </span>

          <span className="folio-shadow relative z-10 flex h-[212px] w-full flex-col items-center justify-center overflow-hidden rounded-[26px] bg-gradient-to-br from-cobalt via-ndop to-midnight text-champagne transition-transform duration-500 ease-soft group-hover:translate-y-1 sm:h-[248px] lg:h-[276px]">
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
            <span className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-champagne/40 bg-gradient-to-br from-[#cf8e6e] via-gold to-bronze text-midnight shadow-[0_12px_28px_rgba(0,0,0,0.38),inset_0_1px_1px_rgba(255,255,255,0.45)] transition-transform duration-500 ease-soft group-hover:scale-105 sm:h-24 sm:w-24 lg:h-28 lg:w-28">
              <span className="font-serif text-xl font-semibold tracking-[0.1em] sm:text-2xl lg:text-3xl">
                {couple.initials}
              </span>
            </span>
            <span className="absolute bottom-5 flex items-center gap-1.5 font-serif text-sm tracking-[0.06em] text-champagne/85 transition-colors group-hover:text-champagne lg:bottom-6 lg:text-base">
              <span>{t("openFolder")}</span>
              <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </span>
        </button>
      </div>

      {/* ─── État 2 : timeline unifiée (prénoms + décompte JJ + connecteurs + 5 cartes) ─── */}
      <div
        aria-hidden={!open}
        className={cn(
          "absolute inset-0 z-20 flex h-dvh w-full flex-col items-center justify-between overflow-hidden px-0 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] transition-all duration-700 ease-soft md:justify-center md:px-6 md:py-5",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none translate-y-5 opacity-0",
        )}
      >
        <div
          className={cn(
            "flex shrink-0 flex-col items-center gap-3 px-4 text-center transition-all duration-600 ease-soft md:w-full md:max-w-[1260px] md:px-0",
            open ? "translate-y-0 opacity-100 delay-75" : "translate-y-3 opacity-0",
          )}
        >
          {/* En-tête éditorial des mariés */}
          <div className="flex flex-col items-center gap-1.5">
            <span className="flex items-center gap-3 font-mono text-[9px] uppercase tracking-[0.26em] text-muted sm:text-[10px]">
              <span aria-hidden className="h-px w-6 bg-gold/60 sm:w-10" />
              <span>{city} · 04.2027</span>
              <span aria-hidden className="h-px w-6 bg-gold/60 sm:w-10" />
            </span>

            <h1 className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-serif text-4xl font-normal tracking-[0.04em] text-ndop sm:gap-x-5 sm:text-5xl lg:text-6xl xl:text-[4.25rem]">
              <span>{couple.first}</span>
              <span aria-hidden className="relative flex h-9 w-9 items-center justify-center sm:h-11 sm:w-11 lg:h-12 lg:w-12">
                <span className="absolute inset-0 rotate-45 rounded-[3px] border border-gold/55 bg-champagne/40" />
                <span className="relative font-serif text-2xl italic font-light text-gold sm:text-3xl">&amp;</span>
              </span>
              <span>{couple.second}</span>
            </h1>
          </div>

          <Countdown target={weddingStartsAt} tone="light" />
        </div>

        {/* Connecteurs verticaux reliant la timeline aux 5 cartes de navigation (desktop) */}
        <div className="flex w-full flex-col items-center gap-2.5 md:max-w-[1260px] md:gap-0">
          <div aria-hidden className="hidden w-full grid-cols-5 gap-3 px-1 md:grid lg:gap-4">
            {roles.map((role) => {
              const scene = sceneOf(role.path[0]);
              const active = hoveredScene === scene.key;
              return (
                <div key={role.id} className="flex flex-col items-center">
                  <span
                    className={cn(
                      "h-4 w-[1.5px] transition-colors duration-300",
                      active ? "bg-gold" : "bg-ndop/25",
                    )}
                  />
                  <span
                    className={cn(
                      "flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] transition-all duration-300",
                      active
                        ? "bg-gold text-midnight shadow-sm"
                        : "bg-paper text-muted ring-1 ring-line",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        active ? "bg-midnight" : "bg-ndop/50",
                      )}
                    />
                    {String(scene.number).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "h-3 w-[1.5px] transition-colors duration-300",
                      active ? "bg-gold" : "bg-ndop/25",
                    )}
                  />
                </div>
              );
            })}
          </div>

          {/* Cartes menu : carrousel snap mobile / grille 5 colonnes alignée sous la timeline desktop */}
          <div
            ref={scrollerRef}
            onScroll={handleScroll}
            onPointerLeave={() => setHoveredScene(null)}
            className="group/deck no-scrollbar flex w-full snap-x snap-mandatory gap-4 overflow-x-auto px-[14vw] py-2 sm:px-[24vw] md:grid md:grid-cols-5 md:gap-3 md:overflow-visible md:px-1 md:py-0 lg:gap-4"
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
          <div className="flex items-center gap-1.5 md:hidden" role="tablist" aria-label={t("openFolder")}>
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
                  activeSlide === index ? "w-6 bg-ndop" : "w-1.5 bg-ndop/25",
                )}
              />
            ))}
          </div>
        </div>

        <div
          className={cn(
            "flex w-full max-w-xs shrink-0 items-center justify-center gap-3 px-4 transition-all duration-600 ease-soft md:mt-5 md:w-auto md:max-w-none",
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
            className="inline-flex min-h-10 items-center rounded-full bg-paper px-5 text-xs font-medium text-zinc shadow-sm ring-1 ring-ink/10 transition-colors hover:text-ndop hover:ring-ndop/30 active:scale-[0.98]"
          >
            {t("closeFolder")}
          </button>
          <SceneLink
            href="/histoire"
            tabIndex={open ? 0 : -1}
            className="group inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-full bg-ndop px-7 text-xs font-medium text-paper shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-cobalt active:scale-[0.98] md:flex-initial"
          >
            <span>{t("startJourney")}</span>
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </SceneLink>
        </div>
      </div>
    </div>
  );
}
