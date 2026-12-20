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
  readonly className?: string;
}

/** Un losange glissé dans la page. Discret, mais cliquable. */
export function HiddenClue({ id, className }: HiddenClueProps) {
  const t = useTranslations("games.clues");
  const { found, reveal } = useClues();
  const [open, setOpen] = useState(false);
  const clue = clueCatalog.find((item) => item.id === id);
  if (!clue) return null;

  const isFound = found.includes(id);
  const letter = letterFor(clue, t("secretWord"));

  const handleClick = () => {
    reveal(id);
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={isFound ? t("found") : t("locked")}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center text-ink/30 transition duration-300 ease-bounce hover:scale-125 hover:text-ink",
          className,
        )}
      >
        <DiamondGlyph filled={isFound} />
      </button>
      {open ? <ClueReveal id={id} letter={letter} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
