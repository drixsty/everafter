"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { couple } from "@/config/wedding";
import { ClueCounter } from "@/features/clues/ui/clue-counter";
import { usePathname } from "@/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import { scenes, type Scene } from "../domain/scenes";
import { formatTimecode } from "../domain/timecode";
import { SceneBackdrop } from "./scene-backdrop";
import { SceneLink } from "./scene-link";

const isActive = (pathname: string, scene: Scene) => pathname === scene.href;

/**
 * Menu supérieur façon timeline de film :
 * — Desktop : pilule discrète au repos, déployée au survol et réduite dès que la souris quitte le menu.
 * — Mobile : barre compacte 6 segments + tiroir photo.
 */
export function SceneMenu() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (pathname === "/") return null;

  const activeIdx = Math.max(
    0,
    scenes.findIndex((scene) => pathname === scene.href),
  );
  const activeScene = scenes[activeIdx] ?? scenes[0];
  const progressRatio = scenes.length > 1 ? activeIdx / (scenes.length - 1) : 1;

  const totalRuntime = scenes.reduce((sum, s) => sum + s.runtime, 0);
  const elapsedBefore = scenes.slice(0, activeIdx).reduce((sum, s) => sum + s.runtime, 0);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-2 sm:px-6 sm:pt-2.5">
      <a href="#content" className="pointer-events-auto sr-only focus:not-sr-only">
        {t("skip")}
      </a>

      {/* ─── Desktop : pilule discrète au repos, déployée uniquement au survol (ou navigation clavier) ─── */}
      <div className="group pointer-events-auto relative mx-auto hidden w-fit justify-center md:flex">
        {/* État discret au repos */}
        <div
          aria-hidden
          className="soft-shadow flex h-8 cursor-default items-center gap-3 rounded-full bg-paper/82 px-3.5 ring-1 ring-ink/10 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-0 group-has-[:focus-visible]:opacity-0"
        >
          <span className="font-serif text-xs font-medium tracking-[0.08em] text-ndop">
            {couple.initials}
          </span>
          <span className="h-3 w-px bg-line" />
          <div className="grid w-16 grid-cols-6 gap-0.5">
            {scenes.map((scene, idx) => (
              <span
                key={scene.key}
                className={cn(
                  "h-[2px] rounded-full",
                  idx === activeIdx ? "bg-gold" : idx < activeIdx ? "bg-ndop" : "bg-line",
                )}
              />
            ))}
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-zinc">
            {String(activeScene.number).padStart(2, "0")} · {t(activeScene.key)}
          </span>
        </div>

        {/* Barre complète ouverte au survol et refermée dès que la souris sort */}
        <div className="soft-shadow pointer-events-none absolute left-1/2 top-0 flex h-[60px] w-[min(calc(100vw-3rem),70rem)] -translate-x-1/2 -translate-y-1.5 items-center justify-between gap-4 rounded-2xl bg-paper/95 px-4 opacity-0 ring-1 ring-ink/10 backdrop-blur-xl transition-all duration-250 ease-soft group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-has-[:focus-visible]:pointer-events-auto group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100">
          <SceneLink
            href="/"
            direction="back"
            aria-label={t("home")}
            className="flex h-9 shrink-0 items-center gap-2 rounded-lg bg-ndop px-3 font-serif text-sm font-medium tracking-[0.08em] text-champagne transition-colors hover:bg-cobalt"
          >
            <span aria-hidden className="text-[8px] opacity-80">◀</span>
            <span>{couple.initials}</span>
          </SceneLink>

          <nav aria-label={t("menu")} className="relative flex-1">
            <div
              aria-hidden
              className="pointer-events-none absolute top-[11px] h-[2px]"
              style={{ left: "8.333%", right: "8.333%" }}
            >
              <div className="absolute inset-x-0 -top-[3px] flex justify-between opacity-25">
                {Array.from({ length: 31 }, (_, i) => (
                  <span key={i} className={cn("w-px bg-ink", i % 6 === 0 ? "h-2.5" : "h-1.5")} />
                ))}
              </div>
              <span className="absolute inset-0 rounded-full bg-line" />
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-ndop transition-all duration-500 ease-soft"
                style={{ width: `${Math.round(progressRatio * 100)}%` }}
              />
            </div>

            <div className="relative z-10 grid grid-cols-6">
              {scenes.map((scene, idx) => {
                const active = isActive(pathname, scene);
                const passed = idx < activeIdx;
                return (
                  <SceneLink
                    key={scene.key}
                    href={scene.href}
                    aria-current={active ? "page" : undefined}
                    className="group/item relative flex flex-col items-center gap-1 py-1 focus-visible:outline-offset-2"
                  >
                    {active ? (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -top-0.5 left-1/2 h-5 w-[1.5px] -translate-x-1/2 bg-gold"
                      />
                    ) : null}

                    <span className="relative flex h-4 items-center justify-center">
                      <span
                        className={cn(
                          "block rounded-full transition-all duration-250 ease-soft",
                          active
                            ? "h-3 w-3 bg-gold ring-4 ring-gold/25"
                            : passed
                              ? "h-2.5 w-2.5 bg-ndop group-hover/item:scale-125"
                              : "h-2.5 w-2.5 bg-paper ring-2 ring-ink/35 group-hover/item:scale-125 group-hover/item:ring-ndop",
                        )}
                      />
                    </span>

                    <span
                      className={cn(
                        "flex items-baseline gap-1 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.06em] transition-colors",
                        active
                          ? "font-semibold text-ndop"
                          : passed
                            ? "text-zinc group-hover/item:text-ndop"
                            : "text-muted group-hover/item:text-ink",
                      )}
                    >
                      <span className={active ? "text-gold" : "opacity-65"}>
                        {String(scene.number).padStart(2, "0")}
                      </span>
                      <span className="font-sans text-[11px] normal-case tracking-normal">
                        {t(scene.key)}
                      </span>
                    </span>
                  </SceneLink>
                );
              })}
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-md bg-cream px-2.5 py-1.5 font-mono text-[10px] tabular-nums text-zinc xl:inline">
              {formatTimecode(elapsedBefore)} / {formatTimecode(totalRuntime)}
            </span>
            <ClueCounter />
          </div>
        </div>
      </div>

      {/* ─── Mobile : barre fine compacte + tiroir photo ─── */}
      <div className="soft-shadow pointer-events-auto mx-auto flex h-12 max-w-6xl items-center justify-between gap-3 rounded-xl bg-paper/92 px-2.5 ring-1 ring-ink/8 backdrop-blur-xl md:hidden">
        <SceneLink
          href="/"
          direction="back"
          aria-label={t("home")}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-ndop px-2.5 font-serif text-xs font-medium tracking-[0.08em] text-champagne"
        >
          <span aria-hidden className="text-[7px] opacity-80">◀</span>
          <span>{couple.initials}</span>
        </SceneLink>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate font-serif text-[15px] font-medium text-ndop">
              {String(activeScene.number).padStart(2, "0")} · {t(activeScene.key)}
            </span>
            <span className="shrink-0 font-mono text-[9px] tabular-nums text-muted">
              {formatTimecode(elapsedBefore)}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1" aria-hidden>
            {scenes.map((scene, idx) => (
              <span
                key={scene.key}
                className={cn(
                  "h-1 rounded-full transition-colors",
                  idx === activeIdx ? "bg-gold" : idx < activeIdx ? "bg-ndop" : "bg-line",
                )}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="scene-sheet"
          aria-label={open ? t("close") : t("menu")}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream text-ndop transition-colors hover:bg-champagne active:scale-95"
        >
          <span aria-hidden className="flex flex-col gap-1.5">
            <span className={cn("block h-[1.5px] w-4 rounded-full bg-current transition-transform duration-200", open && "translate-y-[3.75px] rotate-45")} />
            <span className={cn("block h-[1.5px] w-4 rounded-full bg-current transition-transform duration-200", open && "-translate-y-[3.75px] -rotate-45")} />
          </span>
        </button>
      </div>

      {open ? (
        <div
          className="pointer-events-auto fixed inset-0 top-[60px] z-30 bg-midnight/30 backdrop-blur-[2px] md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      ) : null}

      {open ? (
        <nav
          id="scene-sheet"
          className="card-shadow pointer-events-auto relative z-40 mx-auto mt-2 max-w-lg rounded-2xl bg-paper/97 p-3.5 ring-1 ring-ink/6 backdrop-blur-xl animate-unfold md:hidden"
        >
          <ul className="grid grid-cols-2 gap-2.5">
            {scenes.map((scene) => {
              const active = isActive(pathname, scene);
              return (
                <li key={scene.key}>
                  <SceneLink
                    href={scene.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex h-[84px] flex-col justify-between overflow-hidden rounded-xl bg-ndop p-3 text-white active:scale-[0.98]",
                      active && "ring-2 ring-gold ring-offset-2 ring-offset-paper",
                    )}
                  >
                    <SceneBackdrop sceneKey={scene.key} className="object-center" />
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-midnight/88 via-midnight/45 to-midnight/20" />
                    <span className="relative z-10 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-champagne">
                      <span>{String(scene.number).padStart(2, "0")}</span>
                      <span className="opacity-80">{formatTimecode(scene.runtime)}</span>
                    </span>
                    <span className="relative z-10 font-serif text-xl font-medium leading-none text-white">
                      {t(scene.key)}
                    </span>
                  </SceneLink>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex items-center justify-center border-t border-line px-1 pt-3">
            <ClueCounter />
          </div>
        </nav>
      ) : null}
    </header>
  );
}
