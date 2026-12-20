import type { InputHTMLAttributes } from "react";

interface CheckFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  readonly label: string;
}

export function CheckField({ label, id, ...rest }: CheckFieldProps) {
  return (
    <label
      htmlFor={id}
      className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md border border-line bg-paper px-3.5 text-sm text-ink transition-colors hover:border-ink/35 has-[:checked]:border-ndop has-[:checked]:bg-ndop/5"
    >
      <input id={id} type="checkbox" className="h-3.5 w-3.5 rounded-sm accent-ndop" {...rest} />
      <span className="font-medium">{label}</span>
    </label>
  );
}
