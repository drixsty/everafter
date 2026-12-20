"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import type { ClueId } from "../domain/clue";

interface ClueRevealProps {
  readonly id: ClueId;
  readonly letter: string;
  readonly onClose: () => void;
}

/** Modale portail plein écran révélant la lettre trouvée (jamais rognée par un conteneur). */
export function ClueReveal({ id, letter, onClose }: ClueRevealProps) {
  const t = useTranslations("games.clues");
  const tNav = useTranslations("nav");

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
        className="card-shadow w-full max-w-sm overflow-hidden rounded-2xl bg-paper ring-1 ring-ink/10 animate-unfold"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col items-center gap-4 bg-ndop px-6 py-7 text-center text-paper">
          <span className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-champagne/90">
            <span aria-hidden className="h-px w-5 bg-gold/60" />
            <span>{t("found")}</span>
            <span aria-hidden className="h-px w-5 bg-gold/60" />
          </span>

          <div className="relative flex h-20 w-20 items-center justify-center">
            <span
              aria-hidden
              className="absolute inset-1.5 rotate-45 rounded-[3px] bg-white/10 ring-1 ring-gold/70"
            />
            <span className="relative font-serif text-4xl font-medium text-champagne">
              {letter}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 px-6 py-6 text-center sm:px-7">
          <h2 id={`clue-${id}-title`} className="title-display text-3xl text-ndop">
            {t(`items.${id}.title`)}
          </h2>
          <p className="max-w-xs text-sm leading-relaxed text-zinc">
            {t(`items.${id}.story`)}
          </p>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-md bg-ndop px-5 text-[13px] font-medium text-paper transition-colors hover:bg-cobalt"
          >
            {tNav("close")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
