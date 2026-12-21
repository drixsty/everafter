"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";

interface GamesTabsProps {
  readonly clues: ReactNode;
  readonly quiz: ReactNode;
  readonly whoIsWho: ReactNode;
}

const tabs = ["clues", "quiz", "whoIsWho"] as const;
type TabKey = (typeof tabs)[number];

/** Page Jeux : sélecteur en pilules compact sur une ligne (mobile & desktop) sans timeline. */
export function GamesTabs({ clues, quiz, whoIsWho }: GamesTabsProps) {
  const t = useTranslations("games");
  const [active, setActive] = useState<TabKey>("clues");

  const panels: Record<TabKey, ReactNode> = { clues, quiz, whoIsWho };

  return (
    <div className="flex w-full flex-col gap-6 sm:gap-7">
      {/* ─── Sélecteur en pilules : 3 onglets toujours visibles sur mobile ─── */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label={t("title")}
          className="grid w-full grid-cols-3 items-center gap-1 rounded-full bg-ecru p-1 ring-1 ring-ink/6 sm:inline-flex sm:w-auto"
        >
          {tabs.map((key) => {
            const selected = active === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(key)}
                className={cn(
                  "inline-flex min-h-9 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-medium transition-all duration-200 sm:gap-2 sm:px-5 sm:text-sm",
                  selected ? "bg-paper text-ink shadow-sm" : "text-zinc hover:text-ink",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                    selected ? "bg-cobalt" : "hidden sm:block sm:bg-transparent",
                  )}
                />
                <span className="truncate whitespace-nowrap sm:hidden">{t(`${key}.shortTitle`)}</span>
                <span className="hidden whitespace-nowrap sm:inline">{t(`${key}.title`)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Zone de jeu ouverte directement sur le fond ─── */}
      <div key={active} role="tabpanel" className="min-w-0 animate-rise">
        {panels[active]}
      </div>
    </div>
  );
}
