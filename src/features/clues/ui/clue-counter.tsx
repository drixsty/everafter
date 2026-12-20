"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useClues } from "./clue-provider";
import { DiamondGlyph } from "./diamond-glyph";

/** Compteur d'indices sobre dans la navigation intérieure. */
export function ClueCounter() {
  const t = useTranslations("games.clues");
  const { found, total, hydrated } = useClues();

  return (
    <Link
      href="/jeux"
      className="label-mono inline-flex items-center gap-1.5 rounded-md border border-line bg-paper px-2.5 py-1 text-ink transition-colors hover:border-ink"
    >
      <DiamondGlyph filled={hydrated && found.length > 0} size={10} />
      <span className="tabular-nums">{t("counter", { found: hydrated ? found.length : 0, total })}</span>
    </Link>
  );
}
