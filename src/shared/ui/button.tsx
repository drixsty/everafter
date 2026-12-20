import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

export type ButtonVariant = "ink" | "ndop" | "ghost";

export const buttonClasses = (variant: ButtonVariant = "ink", className?: string) =>
  cn(
    "inline-flex min-h-11 items-center justify-center gap-2 px-6 font-mono text-xs uppercase tracking-[0.12em]",
    "transition-colors duration-200 ease-studio disabled:cursor-not-allowed disabled:opacity-50",
    variant === "ink" && "bg-ink text-snow hover:bg-zinc",
    variant === "ndop" && "bg-ndop text-snow hover:bg-ink",
    variant === "ghost" && "border border-ink text-ink hover:bg-ink hover:text-snow",
    className,
  );

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
}

export function Button({ variant, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className)} {...rest} />;
}
