import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface SectionProps {
  readonly title: string;
  readonly children: ReactNode;
  readonly className?: string;
  readonly aside?: ReactNode;
  readonly shot?: string;
}

/** Bloc éditorial rythmé façon marqueur de chapitre sur la timeline du film. */
export function Section({ title, children, className, aside, shot }: SectionProps) {
  return (
    <section
      className={cn(
        "reveal soft-shadow flex flex-col gap-5 rounded-2xl bg-paper p-6 sm:p-9",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b border-line/70 pb-4">
        <div className="flex flex-col gap-1.5">
          {shot ? (
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-gold">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ndop" />
              {shot}
            </span>
          ) : null}
          <h2 className="title-display text-3xl text-ndop sm:text-4xl">{title}</h2>
        </div>
        {aside}
      </div>
      <div className="text-[15px] leading-[1.72] text-zinc">{children}</div>
    </section>
  );
}
