"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";

export const checklistItems = ["visa", "letter", "vaccine", "malaria", "flights", "hotel"] as const;
type Item = (typeof checklistItems)[number];

const KEY = "everafter:checklist:v1";

const load = (): Item[] => {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((value): value is Item => checklistItems.includes(value)) : [];
  } catch {
    return [];
  }
};

/** Liste de préparation au voyage avec barre de progression animée. */
export function TravelChecklist() {
  const t = useTranslations("voyage");
  const [done, setDone] = useState<Item[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDone(load());
  }, []);

  const toggle = (item: Item) =>
    setDone((current) => {
      const next = current.includes(item) ? current.filter((value) => value !== item) : [...current, item];
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // ignoré
      }
      return next;
    });

  const progress = Math.round((done.length / checklistItems.length) * 100);

  return (
    <section className="soft-shadow flex flex-col gap-5 rounded-3xl bg-ndop p-6 text-white sm:p-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="title-display text-2xl text-white sm:text-3xl">{t("checklistTitle")}</h2>
          <span className="rounded-full bg-white/15 px-3 py-1 font-mono text-xs tabular-nums text-champagne">
            {progress}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gold transition-all duration-500 ease-soft"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <ol className="flex flex-col gap-2">
        {checklistItems.map((item, index) => {
          const checked = done.includes(item);
          return (
            <li key={item}>
              <button
                type="button"
                aria-pressed={checked}
                onClick={() => toggle(item)}
                className={cn(
                  "flex min-h-12 w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-left text-sm transition-all active:scale-[0.99]",
                  checked ? "bg-white/12 text-white/55" : "bg-white/6 text-white hover:bg-white/12",
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[10px] transition-colors",
                    checked ? "bg-gold text-ndop" : "ring-1 ring-white/35 text-champagne",
                  )}
                >
                  {checked ? "✓" : String(index + 1).padStart(2, "0")}
                </span>
                <span className={cn("leading-snug", checked && "line-through")}>{t(`checklist.${item}`)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
