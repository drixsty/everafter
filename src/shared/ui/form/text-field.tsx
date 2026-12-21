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
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={name} className="text-xs font-medium text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "min-h-11 rounded-2xl border bg-paper px-4 text-sm text-ink outline-none transition-colors focus:border-cobalt focus:ring-2 focus:ring-cobalt/12",
          error ? "border-terre" : "border-line hover:border-ink/25",
        )}
        {...rest}
      />
      {error ? (
        <p id={errorId} className="text-xs font-medium text-terre">
          {error}
        </p>
      ) : null}
    </div>
  );
}
