import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface NdopBandProps {
  readonly className?: string;
  readonly clue?: ReactNode;
}

const DIAMONDS = 22;

/** Bandeau géométrique compact inspiré du tissu ndop. */
export function NdopBand({ className, clue }: NdopBandProps) {
  return (
    <div className={cn("flex items-center justify-between gap-2 overflow-hidden rounded-xl bg-ndop px-4 py-3 sm:px-5 sm:py-3.5", className)}>
      {Array.from({ length: DIAMONDS }, (_, index) =>
        index === 13 && clue ? (
          <span key={index} className="shrink-0">{clue}</span>
        ) : (
          <svg
            key={index}
            width="12"
            height="12"
            viewBox="0 0 14 14"
            aria-hidden
            className={cn("shrink-0", index > 14 ? "hidden sm:block" : undefined)}
          >
            <path
              d="M7 1 L13 7 L7 13 L1 7 Z"
              className={index % 3 === 0 ? "fill-paper/90 stroke-paper/90" : "fill-none stroke-ndop-soft/65"}
              strokeWidth={1.1}
            />
          </svg>
        ),
      )}
    </div>
  );
}
