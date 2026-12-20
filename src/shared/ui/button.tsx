import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

export type ButtonVariant = "ink" | "ndop" | "ghost" | "outline" | "light";

export const buttonClasses = (variant: ButtonVariant = "ink", className?: string) =>
  cn(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-medium",
    "transition-all duration-250 ease-soft hover:-translate-y-0.5 active:translate-y-0",
    "disabled:pointer-events-none disabled:opacity-45",
    variant === "ink" && "bg-ink text-paper shadow-sm hover:bg-ndop hover:shadow-md",
    variant === "ndop" && "bg-ndop text-paper shadow-sm hover:bg-cobalt hover:shadow-md",
    variant === "ghost" && "bg-paper text-ink shadow-[0_1px_2px_rgba(23,20,18,0.08)] ring-1 ring-ink/10 hover:ring-ink/25",
    variant === "outline" && "ring-1 ring-ink/25 text-ink hover:bg-ink hover:text-paper",
    variant === "light" && "bg-paper text-ink shadow-sm hover:bg-champagne",
    className,
  );

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
}

export function Button({ variant, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className)} {...rest} />;
}
