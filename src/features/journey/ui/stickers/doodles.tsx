import { stroke, type StickerProps } from "./sticker-props";

/** Petites étincelles dessinées à la main. */
export function SparklesDoodle({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden>
      <path d="M22 6 L25 19 L38 22 L25 25 L22 38 L19 25 L6 22 L19 19 Z" fill="none" {...stroke} strokeWidth={2} />
      <path d="M44 34 L46 42 L54 44 L46 46 L44 54 L42 46 L34 44 L42 42 Z" fill="none" {...stroke} strokeWidth={2} />
    </svg>
  );
}

/** La boucle griffonnée. */
export function SquiggleDoodle({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 80 60" className={className} aria-hidden>
      <path d="M6 30 C20 4 40 4 36 22 C32 40 12 34 24 20 C34 10 56 8 60 26 C62 36 54 46 40 52" fill="none" {...stroke} strokeWidth={2} />
    </svg>
  );
}

/** Les traits d'éclat, comme dans une BD. */
export function BurstDoodle({ className }: StickerProps) {
  return (
    <svg viewBox="0 0 60 40" className={className} aria-hidden>
      <path d="M10 30 L18 12 M28 28 L30 6 M44 30 L52 14" fill="none" {...stroke} strokeWidth={2} />
    </svg>
  );
}
