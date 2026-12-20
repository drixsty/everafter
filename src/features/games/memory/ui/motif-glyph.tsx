import type { Motif } from "../domain/memory";

/** Motifs géométriques inspirés du ndop, tracés en blanc sur indigo. */
const paths: Record<Motif, string> = {
  losange: "M24 6 L42 24 L24 42 L6 24 Z M24 16 L32 24 L24 32 L16 24 Z",
  chevron: "M6 18 L24 30 L42 18 M6 30 L24 42 L42 30 M6 6 L24 18 L42 6",
  croix: "M20 6 H28 V20 H42 V28 H28 V42 H20 V28 H6 V20 H20 Z",
  damier: "M6 6 H18 V18 H6 Z M30 6 H42 V18 H30 Z M18 18 H30 V30 H18 Z M6 30 H18 V42 H6 Z M30 30 H42 V42 H30 Z",
  soleil: "M24 14 A10 10 0 1 1 23.99 14 Z M24 2 V9 M24 39 V46 M2 24 H9 M39 24 H46 M8 8 L13 13 M35 35 L40 40 M40 8 L35 13 M8 40 L13 35",
  spirale: "M24 24 m-2 0 a2 2 0 1 1 4 0 a6 6 0 1 1 -12 0 a10 10 0 1 1 20 0 a14 14 0 1 1 -28 0 a18 18 0 1 1 36 0",
};

const filled: ReadonlySet<Motif> = new Set(["croix", "damier"]);

export function MotifGlyph({ motif }: { readonly motif: Motif }) {
  return (
    <svg viewBox="0 0 48 48" className="h-3/5 w-3/5" aria-hidden>
      <path
        d={paths[motif]}
        className={filled.has(motif) ? "fill-snow" : "fill-none stroke-snow"}
        strokeWidth={2}
        fillRule="evenodd"
        strokeLinejoin="round"
      />
    </svg>
  );
}
