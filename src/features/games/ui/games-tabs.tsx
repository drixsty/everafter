"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";

interface GamesTabsProps {
  readonly clues: ReactNode;
  readonly quiz: ReactNode;
  readonly whoIsWho: ReactNode;
}

const tabs = [
  { key: "clues", num: "01" },
  { key: "quiz", num: "02" },
  { key: "whoIsWho", num: "03" },
] as const;

type TabKey = (typeof tabs)[number]["key"];

/** Feuillet interactif compact des 3 activités : évite un long défilement vertical. */
export function GamesTabs({ clues, quiz, whoIsWho }: GamesTabsProps) {
  const t = useTranslations("games");
  const [active, setActive] = useState<TabKey>("clues");

  const panels: Record<TabKey, ReactNode> = { clues, quiz, whoIsWho };

  return (
    <div className="soft-shadow w-full overflow-hidden rounded-2xl bg-paper ring-1 ring-ink/6">
      <div
        role="tablist"
        aria-label={t("title")}
        className="grid grid-cols-3 divide-x divide-line border-b border-line bg-cream/45"
      >
        {tabs.map((tab) => {
          const selected = active === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActive(tab.key)}
              className={cn(
                "relative flex cursor-pointer items-center justify-center gap-2 px-3 py-3.5 text-center transition-colors sm:px-5 sm:py-4",
                selected ? "bg-paper text-ndop" : "text-muted hover:bg-paper/65 hover:text-ink",
              )}
            >
              {selected ? (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2.5px] bg-ndop" />
              ) : null}
              <span
                className={cn(
                  "font-mono text-[10px] uppercase tracking-[0.12em]",
                  selected ? "text-gold" : "text-muted/70",
                )}
              >
                {tab.num}
              </span>
              <span className="truncate font-serif text-base font-medium sm:text-lg">
                {t(`${tab.key}.title`)}
              </span>
            </button>
          );
        })}
      </div>

      <div key={active} role="tabpanel" className="p-6 animate-rise sm:p-8">
        {panels[active]}
      </div>
    </div>
  );
}
