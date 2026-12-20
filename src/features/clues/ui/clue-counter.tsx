"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useClues } from "./clue-provider";
import { DiamondGlyph } from "./diamond-glyph";

/** Compteur d'indices, en en-tête, au format horodatage. */
export function ClueCounter() {
  const t = useTranslations("games.clues");
  const { found, total, hydrated } = useClues();

  return (
    <Link
      href="/jeux"
      className="label-mono inline-flex items-center gap-2 rounded-full bg-cream px-3 py-2 text-ink transition-colors hover:bg-bubble"
    >
      <DiamondGlyph filled={hydrated && found.length > 0} size={12} />
      <span className="tabular-nums">{t("counter", { found: hydrated ? found.length : 0, total })}</span>
    </Link>
  );
}
