import { stroke, type StickerProps } from "./sticker-props";

/** L'avion en papier, et sa traînée en pointillés. */
export function PlaneSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <path d="M14 98 Q30 78 22 64 Q16 52 34 48" fill="none" {...stroke} strokeDasharray="2 9" />
      <path d="M30 56 L104 18 L78 100 L60 72 Z" fill="#fffdf7" {...stroke} />
      <path d="M60 72 L104 18 L52 66" fill="var(--color-ndop-soft)" {...stroke} />
      <path d="M60 72 L62 90 L70 80" fill="#fffdf7" {...stroke} />
      <circle cx="74" cy="52" r="3.5" fill="var(--color-ink)" />
      <circle cx="86" cy="46" r="3.5" fill="var(--color-ink)" />
    </svg>
  );
}
