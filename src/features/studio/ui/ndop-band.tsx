import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface NdopBandProps {
  readonly className?: string;
  /** Un losange caché parmi les autres. */
  readonly clue?: ReactNode;
}

const DIAMONDS = 24;

/** Bandeau de losanges inspiré du ndop : la seule zone colorée pleine largeur. */
export function NdopBand({ className, clue }: NdopBandProps) {
  return (
    <div className={cn("flex items-center justify-between gap-2 overflow-hidden bg-ndop px-[6vw] py-5", className)}>
      {Array.from({ length: DIAMONDS }, (_, index) =>
        index === 13 && clue ? (
          <span key={index}>{clue}</span>
        ) : (
          <svg key={index} width="14" height="14" viewBox="0 0 14 14" aria-hidden className="shrink-0">
            <path d="M7 1 L13 7 L7 13 L1 7 Z" className="fill-none stroke-ndop-soft" strokeWidth={1.2} />
          </svg>
        ),
      )}
    </div>
  );
}
