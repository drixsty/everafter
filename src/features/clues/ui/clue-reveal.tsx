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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-6 animate-rise"
      onClick={onClose}
    >
      <div className="flex max-w-md flex-col gap-5 text-snow" onClick={(event) => event.stopPropagation()}>
        <span className="label-mono text-[#a1a1aa]">{t("found")}</span>
        <span className="font-display text-[120px] font-bold leading-none text-ndop-soft">{letter}</span>
        <h2 id={`clue-${id}-title`} className="title-display text-4xl">
          {t(`items.${id}.title`)}
        </h2>
        <Ligne tone="snow" />
        <p className="text-lg leading-relaxed text-[#d4d4d8]">{t(`items.${id}.story`)}</p>
        <button
          type="button"
          onClick={onClose}
          className="self-start font-mono text-xs uppercase tracking-[0.12em] text-snow underline underline-offset-4"
          autoFocus
        >
          {tNav("close")}
        </button>
      </div>
    </div>
  );
}
