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

/** Le carnet de voyage : une liste que l'invité coche, gardée dans son navigateur. */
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
    <section className="reveal flex flex-col gap-5 rounded-[28px] border-2 border-ink bg-ink p-6 text-paper sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="title-display text-3xl">{t("checklistTitle")}</h2>
        <span className="rounded-full bg-sky px-3 py-1 font-mono text-xs text-ink">{progress}%</span>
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
                  "flex w-full items-center gap-4 rounded-2xl border-2 px-4 py-3 text-left transition duration-200 ease-studio",
                  checked ? "border-sky bg-sky text-ink" : "border-paper/20 hover:border-paper/60",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[11px]",
                    checked ? "border-ink bg-paper" : "border-paper/40",
                  )}
                >
                  {checked ? "✓" : String(index + 1).padStart(2, "0")}
                </span>
                <span className={cn(checked && "line-through decoration-2")}>{t(`checklist.${item}`)}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
