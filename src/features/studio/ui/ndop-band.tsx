import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface NdopBandProps {
  readonly className?: string;
  /** Un losange caché parmi les autres. */
  readonly clue?: ReactNode;
}

const DIAMONDS = 22;

/** Bandeau de losanges inspiré du ndop, qui défile lentement comme une pellicule. */
export function NdopBand({ className, clue }: NdopBandProps) {
  return (
    <div
      className={cn(
        "reveal flex items-center justify-between gap-2 overflow-hidden rounded-[28px] border-2 border-ink bg-ndop px-6 py-6",
        className,
      )}
    >
      {Array.from({ length: DIAMONDS }, (_, index) =>
        index === 13 && clue ? (
          <span key={index}>{clue}</span>
        ) : (
          <svg key={index} width="18" height="18" viewBox="0 0 14 14" aria-hidden className="shrink-0">
            <path
              d="M7 1 L13 7 L7 13 L1 7 Z"
              className={index % 3 === 0 ? "fill-paper stroke-paper" : "fill-none stroke-ndop-soft"}
              strokeWidth={1.2}
            />
          </svg>
        ),
      )}
    </div>
  );
}
