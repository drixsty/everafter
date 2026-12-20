/** Grain fin, comme à l'étalonnage Studio. Purement décoratif. */
export function Grain() {
  return (
    <svg aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full opacity-[0.035] mix-blend-multiply">
      <filter id="everafter-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#everafter-grain)" />
    </svg>
  );
}
