export interface StickerProps {
  readonly className?: string;
}

/** Trait géométrique sobre partagé par l'ensemble des icônes de chapitre. */
export const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  fill: "none",
};
