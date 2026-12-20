import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface ContainerProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly size?: "text" | "wide";
}

/** Colonne centrée, marges de 6 à 8 % comme dans le cadre Studio. */
export function Container({ children, className, size = "wide" }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-[6vw] sm:px-[7vw]",
        size === "text" ? "max-w-3xl" : "max-w-6xl",
        className,
      )}
    >
      {children}
    </div>
  );
}
