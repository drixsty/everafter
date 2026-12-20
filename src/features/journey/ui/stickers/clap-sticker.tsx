import { stroke, type StickerProps } from "./sticker-props";

/** Calendrier géométrique minimaliste (Le week-end). */
export function ClapSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect x="4" y="7" width="24" height="21" {...stroke} />
      <path d="M4 13h24M10 4v6M22 4v6M10 19h4M18 19h4M10 23h4" {...stroke} />
    </svg>
  );
}
