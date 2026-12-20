"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { ClueId } from "../domain/clue";
import { clueCatalog } from "../domain/clue-catalog";
import { letterFor } from "../domain/clue-progress";
import { useClues } from "./clue-provider";
import { ClueReveal } from "./clue-reveal";
import { DiamondGlyph } from "./diamond-glyph";

interface HiddenClueProps {
  readonly id: ClueId;
  readonly tone?: "light" | "dark";
  readonly className?: string;
}

/** Losange ndop clairement repérable et cliquable pour révéler une lettre. */
export function HiddenClue({ id, tone = "light", className }: HiddenClueProps) {
  const t = useTranslations("games.clues");
  const { found, reveal } = useClues();
  const [open, setOpen] = useState(false);
  const clue = clueCatalog.find((item) => item.id === id);
  if (!clue) return null;

  const isFound = found.includes(id);
  const letter = letterFor(clue, t("secretWord"));
  const label = isFound ? t("found") : t("locked");

  const handleClick = () => {
    reveal(id);
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors duration-200 ease-soft",
          tone === "dark"
            ? isFound
              ? "bg-champagne text-ndop ring-1 ring-champagne"
              : "bg-white/15 text-champagne ring-1 ring-champagne/60 hover:bg-white/25"
            : isFound
              ? "bg-ndop text-champagne ring-1 ring-ndop"
              : "bg-champagne/60 text-bronze ring-1 ring-gold/55 hover:bg-champagne hover:text-ndop hover:ring-gold",
          className,
        )}
      >
        <DiamondGlyph filled={isFound} tone={tone} />
      </button>
      {open ? <ClueReveal id={id} letter={letter} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
