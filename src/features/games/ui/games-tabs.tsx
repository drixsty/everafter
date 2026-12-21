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

/** Page Jeux : sélecteur en pilules centré + zone interactive ouverte directement sur le fond (sans timeline). */
export function GamesTabs({ clues, quiz, whoIsWho }: GamesTabsProps) {
  const t = useTranslations("games");
  const [active, setActive] = useState<TabKey>("clues");

  const panels: Record<TabKey, ReactNode> = { clues, quiz, whoIsWho };

  return (
    <div className="flex w-full flex-col gap-7">
      {/* ─── Sélecteur en pilules centré (mobile & desktop) ─── */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label={t("title")}
          className="no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-ecru p-1 ring-1 ring-ink/6"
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
                  "inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-medium transition-all duration-200 sm:px-5 sm:text-sm",
                  selected
                    ? "bg-paper text-ink shadow-sm"
                    : "text-zinc hover:text-ink",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-colors",
                    selected ? "bg-cobalt" : "bg-transparent",
                  )}
                />
                <span className="whitespace-nowrap">{t(`${key}.title`)}</span>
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
