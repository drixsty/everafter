import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface SectionProps {
  readonly title: string;
  readonly children: ReactNode;
  readonly className?: string;
  readonly aside?: ReactNode;
  /** Numéro de plan, façon découpage technique (signature Studio). */
  readonly shot?: string;
}

/** Un plan de la scène : carte papier, apparition au défilement. */
export function Section({ title, children, className, aside, shot }: SectionProps) {
  return (
    <section className={cn("reveal flex flex-col gap-4 rounded-[28px] border-2 border-ink bg-paper p-6 sm:p-8", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          {shot ? <span className="label-mono">{shot}</span> : null}
          <h2 className="title-display text-2xl sm:text-3xl">{title}</h2>
        </div>
        {aside}
      </div>
      <div className="text-[15px] leading-relaxed text-zinc">{children}</div>
    </section>
  );
}
