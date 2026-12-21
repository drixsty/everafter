"use client";

import type { ReactNode } from "react";
import { useWedding } from "@/features/wedding/ui/wedding-provider";

interface AdminPageHeaderProps {
  readonly index: string;
  readonly title: string;
  readonly aside?: ReactNode;
}

/** En-tête éditorial des écrans d'administration, signé studio. */
export function AdminPageHeader({ index, title, aside }: AdminPageHeaderProps) {
  const { couple } = useWedding();
  return (
    <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-2">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
          <span>{index}</span>
          <span aria-hidden className="opacity-40">—</span>
          <span>{couple.first} &amp; {couple.second}</span>
        </span>
        <h1 className="title-display text-4xl text-ink sm:text-5xl">{title}</h1>
      </div>
      {aside ? <div className="shrink-0">{aside}</div> : null}
    </div>
  );
}
