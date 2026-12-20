import type { ReactNode } from "react";
import { Ligne } from "./ligne";
import { MonoLabel } from "./mono-label";

interface ChapterHeaderProps {
  readonly chapterLabel: string;
  readonly title: string;
  readonly lead?: ReactNode;
  /** Élément glissé à droite du repère (ex. un indice caché). */
  readonly aside?: ReactNode;
}

/** En-tête de chapitre : repère mono, titre Antonio, la Ligne, puis le chapeau. */
export function ChapterHeader({ chapterLabel, title, lead, aside }: ChapterHeaderProps) {
  return (
    <header className="flex flex-col gap-6 border-t-2 border-ink pt-6">
      <div className="flex items-center justify-between gap-4">
        <MonoLabel>{chapterLabel}</MonoLabel>
        {aside}
      </div>
      <h1 className="title-display text-6xl sm:text-8xl">{title}</h1>
      <Ligne />
      {lead ? <p className="max-w-2xl text-lg leading-relaxed text-zinc">{lead}</p> : null}
    </header>
  );
}
