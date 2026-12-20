import { cn } from "@/shared/lib/cn";
import type { MemoryCard } from "../domain/memory";
import { MotifGlyph } from "./motif-glyph";

interface MemoryTileProps {
  readonly card: MemoryCard;
  readonly faceUp: boolean;
  readonly label: string;
  readonly onFlip: (key: number) => void;
}

export function MemoryTile({ card, faceUp, label, onFlip }: MemoryTileProps) {
  const visible = faceUp || card.matched;
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={visible}
      disabled={card.matched}
      onClick={() => onFlip(card.key)}
      className={cn(
        "flex aspect-square items-center justify-center rounded-2xl border-2 border-ink transition duration-300 ease-bounce",
        visible ? "bg-ndop [transform:rotateY(180deg)_scaleX(-1)]" : "bg-sun hover:-rotate-3 hover:bg-coral",
        card.matched && "opacity-80",
      )}
    >
      {visible ? <MotifGlyph motif={card.motif} /> : <span className="title-display text-2xl text-ink">?</span>}
    </button>
  );
}
