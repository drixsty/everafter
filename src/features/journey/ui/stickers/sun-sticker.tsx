import { stroke, type StickerProps } from "./sticker-props";

/** Le soleil de Douala, qui sourit en dormant. */
export function SunSticker({ className }: StickerProps) {
  const rays = Array.from({ length: 12 }, (_, index) => (index * 360) / 12);
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      {rays.map((angle) => (
        <path
          key={angle}
          d="M60 6 L66 22 L54 22 Z"
          fill="var(--color-sun)"
          transform={`rotate(${angle} 60 60)`}
          {...stroke}
          strokeWidth={2.5}
        />
      ))}
      <circle cx="60" cy="60" r="34" fill="var(--color-sun)" {...stroke} />
      <path d="M44 56 q5 5 10 0 M66 56 q5 5 10 0" fill="none" {...stroke} />
      <circle cx="60" cy="68" r="3" fill="var(--color-coral)" />
      <path d="M52 76 Q60 82 68 76" fill="none" {...stroke} />
    </svg>
  );
}
