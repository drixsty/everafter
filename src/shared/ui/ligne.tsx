import { cn } from "@/shared/lib/cn";

interface LigneProps {
  readonly className?: string;
  readonly tone?: "ink" | "snow" | "ndop";
}

/** « La Ligne » Lonside Studio : un trait qui se trace de gauche à droite en 350 ms. */
export function Ligne({ className, tone = "ink" }: LigneProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "block h-px w-24 origin-left animate-ligne",
        tone === "ink" && "bg-ink",
        tone === "snow" && "bg-paper",
        tone === "ndop" && "bg-ndop",
        className,
      )}
    />
  );
}
