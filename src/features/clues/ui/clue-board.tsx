"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { clueCatalog } from "../domain/clue-catalog";
import { letterFor } from "../domain/clue-progress";
import { useClues } from "./clue-provider";
import { SecretWordForm } from "./secret-word-form";

const tileColors = ["bg-sun", "bg-sky", "bg-bubble", "bg-coral", "bg-leaf", "bg-lilac"];

/** Tableau de chasse : une case par indice, la lettre apparaît une fois trouvée. */
export function ClueBoard() {
  const t = useTranslations("games.clues");
  const tNav = useTranslations("nav");
  const { found, complete, reset } = useClues();
  const secret = t("secretWord");

  const placeOf = (id: string) => (id === "credits" ? t("items.credits.title") : tNav(id as "home"));

  return (
    <div className="flex flex-col gap-8">
      <ol className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {clueCatalog.map((clue, index) => {
          const isFound = found.includes(clue.id);
          return (
            <li
              key={clue.id}
              className={cn(
                "flex aspect-[3/4] flex-col justify-between rounded-2xl border-2 p-3 transition-transform duration-300 ease-bounce",
                isFound ? `${tileColors[index % tileColors.length]} -rotate-2 border-ink text-ink` : "border-dashed border-ink/30 bg-cream text-muted",
              )}
            >
              <span className="label-mono text-current opacity-70">{String(index + 1).padStart(2, "0")}</span>
              <span className="title-display text-5xl">{isFound ? letterFor(clue, secret) : "?"}</span>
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
