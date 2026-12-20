interface DiamondGlyphProps {
  readonly filled: boolean;
  readonly size?: number;
  readonly tone?: "light" | "dark";
}

/** Losange du ndop : nettement dessiné à la découverte comme avant. */
export function DiamondGlyph({ filled, size = 16, tone = "light" }: DiamondGlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden className="shrink-0">
      <path
        d="M8 1.5 L14.5 8 L8 14.5 L1.5 8 Z"
        fill="currentColor"
        fillOpacity={filled ? 1 : 0.14}
        className="stroke-current"
        strokeWidth={1.5}
      />
      {filled ? (
        <path
          d="M8 5.2 L10.8 8 L8 10.8 L5.2 8 Z"
          className={tone === "dark" ? "fill-champagne" : "fill-ndop"}
        />
      ) : null}
    </svg>
  );
}
