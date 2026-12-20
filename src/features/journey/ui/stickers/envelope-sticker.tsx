import { stroke, type StickerProps } from "./sticker-props";

/** Enveloppe d'invitation minimaliste (RSVP). */
export function EnvelopeSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect x="3" y="7" width="26" height="18" {...stroke} />
      <path d="M3 8l13 10L29 8" {...stroke} />
    </svg>
  );
}
