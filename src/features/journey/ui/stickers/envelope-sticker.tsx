import { stroke, type StickerProps } from "./sticker-props";

/** L'enveloppe de la réponse, scellée d'un cœur. */
export function EnvelopeSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <rect x="14" y="30" width="92" height="64" rx="8" fill="#fffdf7" {...stroke} />
      <path d="M16 34 L60 68 L104 34" fill="none" {...stroke} />
      <path d="M16 92 L48 60 M104 92 L72 60" fill="none" {...stroke} />
      <path
        d="M60 82 C52 74 46 70 46 64 C46 58 54 56 60 63 C66 56 74 58 74 64 C74 70 68 74 60 82 Z"
        fill="var(--color-coral)"
        {...stroke}
      />
      <path d="M96 14 L98 20 L104 22 L98 24 L96 30 L94 24 L88 22 L94 20 Z" fill="var(--color-sun)" {...stroke} strokeWidth={2} />
    </svg>
  );
}
