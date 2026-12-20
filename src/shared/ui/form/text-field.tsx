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
          "min-h-10 rounded-md border bg-paper px-3.5 text-sm text-ink outline-none transition-colors focus:border-ink",
          error ? "border-terre" : "border-line hover:border-ink/35",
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
