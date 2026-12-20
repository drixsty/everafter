"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { clueCatalog } from "../domain/clue-catalog";
import { letterFor } from "../domain/clue-progress";
import { useClues } from "./clue-provider";
import { SecretWordForm } from "./secret-word-form";

/** Tableau de chasse : une case par indice, la lettre apparaît une fois trouvée. */
export function ClueBoard() {
  const t = useTranslations("games.clues");
  const tNav = useTranslations("nav");
  const { found, complete, reset } = useClues();
  const secret = t("secretWord");

  const placeOf = (id: string) => (id === "credits" ? t("items.credits.title") : tNav(id as "home"));

  return (
    <div className="flex flex-col gap-8">
      <ol className="grid grid-cols-4 gap-px border border-line bg-line sm:grid-cols-8">
        {clueCatalog.map((clue, index) => {
          const isFound = found.includes(clue.id);
          return (
            <li
              key={clue.id}
              className={cn(
                "flex aspect-[3/4] flex-col justify-between p-3",
                isFound ? "bg-ndop text-snow" : "bg-white text-muted",
              )}
            >
              <span className="label-mono text-current opacity-70">{String(index + 1).padStart(2, "0")}</span>
              <span className="font-display text-5xl font-bold">{isFound ? letterFor(clue, secret) : "·"}</span>
              <span className="truncate font-mono text-[10px] uppercase tracking-wider">
                {isFound ? t(`items.${clue.id}.title`) : placeOf(clue.id)}
              </span>
            </li>
          );
        })}
      </ol>
      {complete ? (
        <div className="flex flex-col gap-4">
          <p className="text-zinc">{t("allFound")}</p>
          <SecretWordForm />
        </div>
      ) : null}
      {found.length > 0 ? (
        <button type="button" onClick={reset} className="label-mono self-start underline underline-offset-4">
          {t("reset")}
        </button>
      ) : null}
    </div>
  );
}
