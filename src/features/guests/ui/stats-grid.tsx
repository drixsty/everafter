import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { GuestStats } from "../domain/guest";

interface StatsGridProps {
  readonly stats: GuestStats;
  readonly arrivals: number;
}

export function StatsGrid({ stats, arrivals }: StatsGridProps) {
  const t = useTranslations("admin.dashboard");
  const cells = [
    { key: "pending", value: stats.pending.replies, sub: t("people", { count: stats.pending.people }), dot: "bg-gold", dark: false },
    { key: "approved", value: stats.approved.replies, sub: t("people", { count: stats.approved.people }), dot: "bg-cobalt", dark: false },
    { key: "declined", value: stats.declined.replies, sub: t("people", { count: stats.declined.people }), dot: "bg-muted", dark: false },
    { key: "arrivals", value: arrivals, sub: "QR", dot: "bg-sage", dark: true },
  ] as const;

  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
      {cells.map((cell) => (
        <div
          key={cell.key}
          className={cn(
            "flex flex-col justify-between gap-3 rounded-[24px] p-5 sm:p-6",
            cell.dark
              ? "bg-midnight text-paper shadow-[0_18px_40px_-20px_rgba(15,17,22,0.55)] ring-1 ring-white/10"
              : "soft-shadow bg-paper text-ink ring-1 ring-ink/8",
          )}
        >
          <dt className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "font-mono text-[10px] uppercase tracking-[0.14em]",
                cell.dark ? "text-paper/65" : "text-muted",
              )}
            >
              {t(cell.key)}
            </span>
            <span aria-hidden className={cn("h-2 w-2 rounded-full", cell.dot)} />
          </dt>
          <dd className="title-display text-4xl tabular-nums sm:text-5xl">{cell.value}</dd>
          <dd className={cn("font-mono text-[11px]", cell.dark ? "text-paper/55" : "text-zinc")}>
            {cell.sub}
          </dd>
        </div>
      ))}
    </dl>
  );
}
