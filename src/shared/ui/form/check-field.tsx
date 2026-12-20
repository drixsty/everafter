import type { InputHTMLAttributes } from "react";

interface CheckFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  readonly label: string;
}

export function CheckField({ label, id, ...rest }: CheckFieldProps) {
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 text-ink">
      <input id={id} type="checkbox" className="h-4 w-4 accent-ndop" {...rest} />
      <span>{label}</span>
    </label>
  );
}
