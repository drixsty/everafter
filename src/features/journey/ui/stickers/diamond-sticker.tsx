import { stroke, type StickerProps } from "./sticker-props";

/** Le losange du ndop, indigo et blanc, entouré d'étincelles. */
export function DiamondSticker({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <path d="M60 10 L104 60 L60 110 L16 60 Z" fill="var(--color-ndop)" {...stroke} />
      <path d="M60 30 L86 60 L60 90 L34 60 Z" fill="#fffdf7" {...stroke} />
      <path d="M60 46 L72 60 L60 74 L48 60 Z" fill="var(--color-ndop)" {...stroke} />
      <path d="M104 14 L106 22 L114 24 L106 26 L104 34 L102 26 L94 24 L102 22 Z" fill="#fffdf7" {...stroke} strokeWidth={2} />
      <path d="M14 92 L15.5 98 L21 99.5 L15.5 101 L14 107 L12.5 101 L7 99.5 L12.5 98 Z" fill="#fffdf7" {...stroke} strokeWidth={2} />
    </svg>
  );
}
