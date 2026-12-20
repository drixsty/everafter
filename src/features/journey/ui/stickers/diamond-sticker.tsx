import { stroke, type StickerProps } from "./sticker-props";

/** Losange ndop double (Traditions). */
export function DiamondSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <path d="M16 3L29 16L16 29L3 16Z" {...stroke} />
      <path d="M16 10L22 16L16 22L10 16Z" {...stroke} />
      <circle cx="16" cy="16" r="1.25" fill="currentColor" />
    </svg>
  );
}
