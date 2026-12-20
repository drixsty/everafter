import type { InputHTMLAttributes } from "react";

interface CheckFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  readonly label: string;
}

export function CheckField({ label, id, ...rest }: CheckFieldProps) {
  return (
    <label
      htmlFor={id}
      className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-2 border-line bg-paper px-4 text-ink transition-colors has-[:checked]:border-ink has-[:checked]:bg-sun"
    >
      <input id={id} type="checkbox" className="h-4 w-4 accent-ink" {...rest} />
      <span className="font-medium">{label}</span>
    </label>
  );
}
