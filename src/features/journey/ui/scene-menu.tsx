"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { couple } from "@/config/wedding";
import { ClueCounter } from "@/features/clues/ui/clue-counter";
import { usePathname } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/shared/layout/locale-switcher";
import { buttonClasses } from "@/shared/ui/button";
import { cn } from "@/shared/lib/cn";
import { scenes, type Scene } from "../domain/scenes";
import { sceneBg } from "./scene-color";
import { SceneLink } from "./scene-link";
import { Sticker } from "./stickers/sticker";

const isActive = (pathname: string, scene: Scene) => pathname === scene.href;

/** Le menu partagé par toutes les scènes : une pilule flottante, comme une télécommande. */
export function SceneMenu() {
  const t = useTranslations("nav");
  const tJourney = useTranslations("journey");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-3 z-40 px-3 sm:top-4">
      <a href="#content" className="sr-only focus:not-sr-only">
        {t("skip")}
      </a>
      <div className="card-shadow mx-auto flex max-w-4xl items-center justify-between gap-2 rounded-full border-2 border-ink bg-paper/95 p-1.5 pl-2 backdrop-blur">
        <SceneLink
          href="/"
          direction="back"
          aria-label={t("home")}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-serif text-sm text-sun"
        >
          {couple.initials}
        </SceneLink>

        <nav className="hidden items-center gap-1 md:flex">
          {scenes
            .filter((scene) => scene.key !== "rsvp")
            .map((scene) => (
              <SceneLink
                key={scene.key}
                href={scene.href}
                aria-current={isActive(pathname, scene) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors",
                  isActive(pathname, scene) ? `${sceneBg[scene.color]} text-ink` : "hover:bg-cream",
                )}
              >
                <span className={cn("h-2 w-2 rounded-full border border-ink", sceneBg[scene.color])} />
                {t(scene.key)}
              </SceneLink>
            ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex">
            <ClueCounter />
          </span>
          <span className="hidden px-1 lg:inline-flex">
            <LocaleSwitcher />
          </span>
          <SceneLink href="/rsvp" className={buttonClasses("ink", "min-h-10 px-5")}>
            {t("rsvp")}
          </SceneLink>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="scene-sheet"
            className="flex h-10 items-center rounded-full border-2 border-ink px-4 text-sm font-semibold md:hidden"
          >
            {open ? t("close") : t("menu")}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="scene-sheet"
          className="card-shadow mx-auto mt-2 grid max-w-4xl grid-cols-2 gap-2 rounded-[28px] border-2 border-ink bg-paper p-3 md:hidden"
        >
          {scenes.map((scene, index) => (
            <SceneLink
              key={scene.key}
              href={scene.href}
              onClick={() => setOpen(false)}
              style={{ animationDelay: `${index * 40}ms` }}
              className={cn(
                "flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-2xl border-2 border-ink p-3 animate-rise",
                sceneBg[scene.color],
              )}
            >
              <span className="label-mono text-ink/70">{tJourney("scene", { number: scene.number })}</span>
              <span className="flex items-end justify-between gap-2">
                <span className="title-display text-xl">{t(scene.key)}</span>
                <Sticker name={scene.sticker} className="h-10 w-10 shrink-0" />
              </span>
            </SceneLink>
          ))}
          <div className="col-span-2 flex items-center justify-between px-2 pt-2">
            <ClueCounter />
            <LocaleSwitcher />
          </div>
        </nav>
      ) : null}
    </header>
  );
}
