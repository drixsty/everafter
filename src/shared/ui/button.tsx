import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

export type ButtonVariant = "ink" | "ndop" | "ghost" | "sun";

export const buttonClasses = (variant: ButtonVariant = "ink", className?: string) =>
  cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold",
    "transition duration-200 ease-studio hover:-translate-y-0.5 active:translate-y-0",
    "disabled:pointer-events-none disabled:opacity-50",
    variant === "ink" && "bg-ink text-paper hover:bg-graphite",
    variant === "ndop" && "bg-ndop text-paper hover:bg-ink",
    variant === "sun" && "border-2 border-ink bg-sun text-ink",
    variant === "ghost" && "border-2 border-line bg-paper text-ink hover:border-ink",
    className,
  );

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
}

export function Button({ variant, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className)} {...rest} />;
}
