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
        "flex aspect-square items-center justify-center border transition-colors duration-300 ease-studio",
        visible ? "border-ndop bg-ndop" : "border-ink bg-ink hover:bg-zinc",
        card.matched && "opacity-80",
      )}
    >
      {visible ? <MotifGlyph motif={card.motif} /> : <span className="font-mono text-[10px] text-muted">E01</span>}
    </button>
  );
}
