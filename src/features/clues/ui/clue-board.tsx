"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { ClueId } from "../domain/clue";
import { letterFor } from "../domain/clue-progress";
import { useClues } from "./clue-provider";
import { SecretWordForm } from "./secret-word-form";

/** Écran des 8 indices, harmonisé avec le Quiz et Qui des deux. */
export function ClueBoard() {
  const t = useTranslations("games.clues");
  const tNav = useTranslations("nav");
  const { found, catalog, items, secretWord, complete, reset } = useClues();
  const secret = secretWord ?? t("secretWord");
  const total = catalog.length;

  const titleOf = (id: ClueId) =>
    items?.find((item) => item.id === id)?.title ?? t(`items.${id}.title`);

  const placeOf = (id: string) => {
    if (id === "credits") return titleOf("credits");
    if (id === "home") return tNav("histoire");
    if (id === "voyage") return `${tNav("infos")} · ${tNav("voyage")}`;
    if (id === "traditions") return `${tNav("infos")} · ${tNav("traditions")}`;
    return tNav(id as "programme");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted sm:text-sm">{t("lead")}</p>
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {t("counter", { found: found.length, total })}
        </span>
      </div>

      <div className="flex min-h-[180px] flex-col justify-center gap-5 sm:min-h-[220px] sm:gap-6">
        <ol className="grid grid-cols-4 gap-2 sm:gap-2.5 lg:grid-cols-8">
          {catalog.map((clue, index) => {
            const isFound = found.includes(clue.id);
            return (
              <li
                key={clue.id}
                className={cn(
                  "flex min-h-[82px] flex-col justify-between rounded-2xl p-2.5 transition-colors sm:min-h-[104px] sm:p-3",
                  isFound
                    ? "bg-cobalt text-paper"
                    : "border border-line bg-ecru/55 text-muted",
                )}
              >
                <span className={cn("font-mono text-[9px] tracking-[0.1em]", isFound ? "text-paper/75" : "text-muted")}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={cn("title-display text-center text-2xl sm:text-3xl", isFound ? "text-paper" : "text-ink/25")}>
                  {isFound ? letterFor(clue, secret) : "◇"}
                </span>
                <span className={cn("truncate text-[9px] font-medium leading-tight", isFound ? "text-paper/85" : "text-muted")}>
                  {isFound ? titleOf(clue.id) : placeOf(clue.id)}
                </span>
              </li>
            );
          })}
        </ol>

        {complete ? (
          <div className="flex flex-col gap-3 border-t border-line pt-5">
            <p className="text-sm text-zinc">{t("allFound")}</p>
            <SecretWordForm />
          </div>
        ) : null}

        {found.length > 0 ? (
          <button
            type="button"
            onClick={reset}
            className="self-start font-mono text-[10px] uppercase tracking-[0.12em] text-muted underline underline-offset-4 hover:text-ndop"
          >
            {t("reset")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
