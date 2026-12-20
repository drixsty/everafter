import type { InputHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly name: string;
  readonly label: string;
  readonly error?: string;
}

export function TextField({ name, label, error, className, ...rest }: TextFieldProps) {
  const errorId = `${name}-error`;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={name} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "min-h-12 rounded-2xl border-2 bg-paper px-4 text-base text-ink outline-none transition-colors focus:border-ink focus:bg-white",
          error ? "border-terre" : "border-line",
        )}
        {...rest}
      />
      {error ? (
        <p id={errorId} className="text-sm font-medium text-terre">
          {error}
        </p>
      ) : null}
    </div>
  );
}
