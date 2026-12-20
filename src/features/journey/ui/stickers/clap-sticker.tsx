import { stroke, type StickerProps } from "./sticker-props";

/** Le clap de tournage : la scène commence. */
export function ClapSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <rect x="18" y="48" width="84" height="54" rx="8" fill="#fffdf7" {...stroke} />
      <path d="M18 48 L100 28 L104 44 L22 64 Z" fill="var(--color-ink)" {...stroke} />
      <path d="M36 44 L46 59 M58 38 L68 53 M80 33 L90 48" stroke="#fffdf7" strokeWidth={5} strokeLinecap="round" />
      <circle cx="44" cy="76" r="4" fill="var(--color-ink)" />
      <circle cx="76" cy="76" r="4" fill="var(--color-ink)" />
      <path d="M52 88 Q60 95 68 88" fill="none" {...stroke} />
    </svg>
  );
}
