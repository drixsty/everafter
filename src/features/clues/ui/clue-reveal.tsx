"use client";

import { useTranslations } from "next-intl";
import { Ligne } from "@/shared/ui/ligne";
import type { ClueId } from "../domain/clue";

interface ClueRevealProps {
  readonly id: ClueId;
  readonly letter: string;
  readonly onClose: () => void;
}

/** Carton révélé à la découverte d'un indice : la lettre, puis le fragment d'histoire. */
export function ClueReveal({ id, letter, onClose }: ClueRevealProps) {
  const t = useTranslations("games.clues");
  const tNav = useTranslations("nav");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`clue-${id}-title`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ndop/95 p-6 animate-rise"
      onClick={onClose}
    >
      <div className="flex max-w-md flex-col gap-5 text-snow" onClick={(event) => event.stopPropagation()}>
        <span className="label-mono text-ndop-soft">{t("found")}</span>
        <span className="flex h-36 w-36 -rotate-6 items-center justify-center rounded-[32px] border-2 border-ink bg-sun title-display text-[110px] text-ink">{letter}</span>
        <h2 id={`clue-${id}-title`} className="title-display text-4xl text-paper">
          {t(`items.${id}.title`)}
        </h2>
        <Ligne tone="snow" />
        <p className="text-lg leading-relaxed text-paper/80">{t(`items.${id}.story`)}</p>
        <button
          type="button"
          onClick={onClose}
          className="self-start rounded-full bg-paper px-6 py-3 text-sm font-semibold text-ink"
          autoFocus
        >
          {tNav("close")}
        </button>
      </div>
    </div>
  );
}
