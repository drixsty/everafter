import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly name: string;
  readonly label: string;
  readonly error?: string;
}

export function TextAreaField({
  name,
  label,
  error,
  rows = 3,
  className,
  ...rest
}: TextAreaFieldProps) {
  const errorId = `${name}-error`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={name} className="text-xs font-medium text-ink">
        {label}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "h-28 resize-none rounded-2xl border bg-paper px-4 py-3 text-sm leading-relaxed text-ink outline-none transition-colors focus:border-cobalt focus:ring-2 focus:ring-cobalt/12",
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
