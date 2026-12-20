import { stroke, type StickerProps } from "./sticker-props";

/** Boussole / axe de voyage minimaliste (Voyage et séjour). */
export function PlaneSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <circle cx="16" cy="16" r="11" {...stroke} />
      <path d="M16 5v3M16 24v3M5 16h3M24 16h3M20.5 11.5l-3 6-6 3 3-6 6-3z" {...stroke} />
    </svg>
  );
}
