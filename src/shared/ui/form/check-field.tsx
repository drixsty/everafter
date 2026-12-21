import type { InputHTMLAttributes } from "react";

interface CheckFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  readonly label: string;
}

/**
 * Case à cocher minimaliste sans cadre externe, alignée sur la charte Blobs
 * (pastille arrondie cobalt, coche vectorielle, focus clavier visible).
 */
export function CheckField({ label, id, ...rest }: CheckFieldProps) {
  return (
    <label
      htmlFor={id}
      className="group inline-flex min-h-9 w-fit cursor-pointer select-none items-center gap-3 py-1 text-sm text-ink"
    >
      <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
        <input id={id} type="checkbox" className="peer sr-only" {...rest} />
        <span
          aria-hidden
          className="flex h-5 w-5 items-center justify-center rounded-[7px] bg-ecru ring-1 ring-ink/15 transition-all duration-200 ease-soft group-hover:bg-paper group-hover:ring-cobalt/50 peer-checked:bg-cobalt peer-checked:ring-cobalt peer-focus-visible:ring-2 peer-focus-visible:ring-cobalt peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper peer-disabled:opacity-45"
        >
          <svg
            viewBox="0 0 12 12"
            fill="none"
            className="h-3 w-3 scale-75 text-paper opacity-0 transition-all duration-200 ease-soft group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100"
          >
            <path
              d="M2.2 6.2 4.8 8.8 9.8 3.4"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
      <span className="font-medium leading-snug text-ink/80 transition-colors duration-200 group-hover:text-ink group-has-[:checked]:text-ink">
        {label}
      </span>
    </label>
  );
}
