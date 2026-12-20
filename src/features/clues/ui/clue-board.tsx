"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { clueCatalog } from "../domain/clue-catalog";
import { letterFor } from "../domain/clue-progress";
import { useClues } from "./clue-provider";
import { SecretWordForm } from "./secret-word-form";

/** Écran des 8 indices, harmonisé avec le Quiz et Qui des deux. */
export function ClueBoard() {
  const t = useTranslations("games.clues");
  const tNav = useTranslations("nav");
  const { found, complete, reset } = useClues();
  const secret = t("secretWord");
  const total = clueCatalog.length;
  const progressPct = (found.length / total) * 100;

  const placeOf = (id: string) => {
    if (id === "credits") return t("items.credits.title");
    if (id === "home") return tNav("histoire");
    if (id === "voyage") return `${tNav("infos")} · ${tNav("voyage")}`;
    if (id === "traditions") return `${tNav("infos")} · ${tNav("traditions")}`;
    return tNav(id as "programme");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted sm:text-sm">{t("lead")}</p>
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {t("counter", { found: found.length, total })}
          </span>
        </div>
        <div className="h-[2px] w-full overflow-hidden bg-line">
          <div
            className="h-full bg-ndop transition-all duration-300 ease-soft"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex min-h-[220px] flex-col justify-center gap-6">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {clueCatalog.map((clue, index) => {
            const isFound = found.includes(clue.id);
            return (
              <li
                key={clue.id}
                className={cn(
                  "flex min-h-[104px] flex-col justify-between rounded-md p-3 transition-colors",
                  isFound
                    ? "bg-ndop text-paper"
                    : "border border-line bg-cream/35 text-muted",
                )}
              >
                <span className={cn("font-mono text-[9px] tracking-[0.12em]", isFound ? "text-champagne/80" : "text-muted")}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={cn("title-display text-center text-3xl", isFound ? "text-champagne" : "text-ink/25")}>
                  {isFound ? letterFor(clue, secret) : "◇"}
                </span>
                <span className={cn("truncate font-mono text-[9px] uppercase tracking-[0.06em]", isFound ? "text-paper/80" : "text-muted")}>
                  {isFound ? t(`items.${clue.id}.title`) : placeOf(clue.id)}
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
