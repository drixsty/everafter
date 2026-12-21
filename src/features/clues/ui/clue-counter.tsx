"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useClues } from "./clue-provider";
import { DiamondGlyph } from "./diamond-glyph";

/** Compteur d'indices en pilule sobre dans la navigation intérieure. */
export function ClueCounter() {
  const t = useTranslations("games.clues");
  const { found, total, hydrated } = useClues();

  return (
    <Link
      href="/jeux"
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-ecru px-3 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:bg-cobalt hover:text-paper"
    >
      <DiamondGlyph filled={hydrated && found.length > 0} size={10} />
      <span className="tabular-nums">{t("counter", { found: hydrated ? found.length : 0, total })}</span>
    </Link>
  );
}
