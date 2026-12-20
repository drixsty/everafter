import { stroke, type StickerProps } from "./sticker-props";

/** Grille géométrique 2×2 (Jeux et indices). */
export function DiceSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect x="5" y="5" width="9" height="9" {...stroke} />
      <rect x="18" y="5" width="9" height="9" {...stroke} />
      <rect x="5" y="18" width="9" height="9" {...stroke} />
      <path d="M22.5 18L27 22.5L22.5 27L18 22.5Z" {...stroke} />
    </svg>
  );
}
