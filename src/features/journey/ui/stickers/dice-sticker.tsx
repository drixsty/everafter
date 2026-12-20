import { stroke, type StickerProps } from "./sticker-props";

/** Deux dés qui roulent : l'envie de jouer. */
export function DiceSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <rect x="14" y="40" width="50" height="50" rx="10" fill="#fffdf7" transform="rotate(-14 39 65)" {...stroke} />
      <circle cx="30" cy="55" r="4" fill="var(--color-ink)" />
      <circle cx="40" cy="66" r="4" fill="var(--color-ink)" />
      <circle cx="50" cy="77" r="4" fill="var(--color-ink)" />
      <rect x="58" y="22" width="48" height="48" rx="10" fill="var(--color-sun)" transform="rotate(12 82 46)" {...stroke} />
      <circle cx="72" cy="38" r="4" fill="var(--color-ink)" />
      <circle cx="92" cy="42" r="4" fill="var(--color-ink)" />
      <circle cx="70" cy="56" r="4" fill="var(--color-ink)" />
      <circle cx="90" cy="60" r="4" fill="var(--color-ink)" />
      <path d="M70 92 q8 -6 16 0 t16 0" fill="none" {...stroke} />
    </svg>
  );
}
