interface DiamondGlyphProps {
  readonly filled: boolean;
  readonly size?: number;
}

/** Le losange du ndop : contour discret tant qu'il n'est pas trouvé, indigo plein ensuite. */
export function DiamondGlyph({ filled, size = 14 }: DiamondGlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden>
      <path
        d="M7 1 L13 7 L7 13 L1 7 Z"
        className={filled ? "fill-ndop stroke-ndop" : "fill-none stroke-current"}
        strokeWidth={1.2}
      />
      {filled ? <path d="M7 4.5 L9.5 7 L7 9.5 L4.5 7 Z" className="fill-snow" /> : null}
    </svg>
  );
}
