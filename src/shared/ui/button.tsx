import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

export type ButtonVariant = "ink" | "ndop" | "ghost" | "outline" | "outline-light" | "light" | "danger";

export const buttonClasses = (variant: ButtonVariant = "ink", className?: string) =>
  cn(
    "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[13px] font-medium",
    "transition-all duration-200 ease-soft active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-45",
    variant === "ink" && "bg-ink text-paper shadow-sm hover:bg-cobalt",
    variant === "ndop" && "bg-ink text-paper shadow-sm hover:bg-cobalt",
    variant === "ghost" && "bg-paper text-ink shadow-[0_1px_2px_rgba(17,19,24,0.06)] ring-1 ring-ink/10 hover:bg-ecru hover:ring-ink/20",
    variant === "outline" && "bg-paper text-ink ring-1 ring-ink/18 hover:bg-ink hover:text-paper",
    variant === "outline-light" && "bg-transparent text-paper ring-1 ring-white/30 hover:bg-paper hover:text-ink",
    variant === "light" && "bg-paper text-ink shadow-sm hover:bg-ecru",
    variant === "danger" && "bg-paper text-terre ring-1 ring-terre/30 hover:bg-terre hover:text-paper",
    className,
  );

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
}

export function Button({ variant, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className)} {...rest} />;
}
