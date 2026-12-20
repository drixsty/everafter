import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

interface MonoLabelProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly as?: "span" | "p" | "div";
}

/** Repère monospace : horodatage, chapitre, métadonnée. */
export function MonoLabel({ children, className, as: Tag = "span" }: MonoLabelProps) {
  return <Tag className={cn("label-mono", className)}>{children}</Tag>;
}
