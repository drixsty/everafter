"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import type { ClueId } from "../domain/clue";
import { useClues } from "./clue-provider";

interface ClueRevealProps {
  readonly id: ClueId;
  readonly letter: string;
  readonly onClose: () => void;
}

/** Modale portail plein écran révélant la lettre trouvée (jamais rognée par un conteneur). */
export function ClueReveal({ id, letter, onClose }: ClueRevealProps) {
  const t = useTranslations("games.clues");
  const tNav = useTranslations("nav");
  const { items } = useClues();
  const item = items?.find((entry) => entry.id === id);
  const title = item?.title ?? t(`items.${id}.title`);
  const story = item?.story ?? t(`items.${id}.story`);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`clue-${id}-title`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-midnight/65 p-4 backdrop-blur-sm animate-backdrop-in sm:p-6"
      onClick={onClose}
    >
      <div
        className="card-shadow w-full max-w-sm overflow-hidden rounded-[24px] bg-paper ring-1 ring-ink/8 animate-unfold"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col items-center gap-4 bg-ink px-6 py-7 text-center text-paper">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-paper/85">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-slate-accent" />
            <span>{t("found")}</span>
          </span>

          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-cobalt text-paper shadow-sm">
            <span className="text-4xl font-bold tracking-[-0.04em]">
              {letter}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 px-6 py-6 text-center sm:px-7">
          <h2 id={`clue-${id}-title`} className="title-display text-3xl text-ink">
            {title}
          </h2>
          <p className="max-w-xs text-sm leading-relaxed text-zinc">
            {story}
          </p>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="mt-3 inline-flex min-h-10 w-full cursor-pointer items-center justify-center rounded-full bg-ink px-5 text-[13px] font-medium text-paper transition-colors hover:bg-cobalt"
          >
            {tNav("close")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
