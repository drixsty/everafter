import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface SectionProps {
  readonly title: string;
  readonly children: ReactNode;
  readonly className?: string;
  readonly aside?: ReactNode;
}

/** Bloc de contenu : filet noir de 2 px, titre Antonio, texte Inter. */
export function Section({ title, children, className, aside }: SectionProps) {
  return (
    <section className={cn("flex flex-col gap-3 border-t-2 border-ink pt-5", className)}>
      <div className="flex items-start justify-between gap-4">
        <h2 className="title-display text-2xl">{title}</h2>
        {aside}
      </div>
      <div className="text-[15px] leading-relaxed text-zinc">{children}</div>
    </section>
  );
}
