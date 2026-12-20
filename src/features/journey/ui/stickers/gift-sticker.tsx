import { stroke, type StickerProps } from "./sticker-props";

/** Le paquet cadeau et son nœud. */
export function GiftSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <rect x="20" y="52" width="80" height="54" rx="6" fill="#fffdf7" {...stroke} />
      <rect x="14" y="38" width="92" height="18" rx="5" fill="var(--color-coral)" {...stroke} />
      <path d="M60 38 V106" {...stroke} />
      <path d="M60 38 C44 18 26 26 36 36 C42 42 54 40 60 38 Z" fill="var(--color-sun)" {...stroke} />
      <path d="M60 38 C76 18 94 26 84 36 C78 42 66 40 60 38 Z" fill="var(--color-sun)" {...stroke} />
      <circle cx="44" cy="78" r="3.5" fill="var(--color-ink)" />
      <circle cx="76" cy="78" r="3.5" fill="var(--color-ink)" />
      <path d="M52 88 Q60 94 68 88" fill="none" {...stroke} />
    </svg>
  );
}
