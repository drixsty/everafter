import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface ContainerProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly size?: "text" | "wide";
}

/** Colonne centrée, marges généreuses et rythme architectural. */
export function Container({ children, className, size = "wide" }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 sm:px-8 lg:px-12",
        size === "text" ? "max-w-3xl" : "max-w-6xl",
        className,
      )}
    >
      {children}
    </div>
  );
}
