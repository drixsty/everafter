export interface StickerProps {
  readonly className?: string;
}

/** Trait commun à tous les stickers : encre épaisse, extrémités arrondies. */
export const stroke = {
  stroke: "var(--color-ink)",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
