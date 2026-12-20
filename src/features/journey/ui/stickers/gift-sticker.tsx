import { stroke, type StickerProps } from "./sticker-props";

/** Repère d'information sobre (Infos pratiques). */
export function GiftSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <circle cx="16" cy="16" r="11" {...stroke} />
      <path d="M16 14v8M16 10v1" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  );
}
