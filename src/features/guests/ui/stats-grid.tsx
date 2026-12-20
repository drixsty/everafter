import { useTranslations } from "next-intl";
import type { GuestStats } from "../domain/guest";

interface StatsGridProps {
  readonly stats: GuestStats;
  readonly arrivals: number;
}

export function StatsGrid({ stats, arrivals }: StatsGridProps) {
  const t = useTranslations("admin.dashboard");
  const cells = [
    { key: "pending", value: stats.pending.replies, sub: t("people", { count: stats.pending.people }) },
    { key: "approved", value: stats.approved.replies, sub: t("people", { count: stats.approved.people }) },
    { key: "declined", value: stats.declined.replies, sub: t("people", { count: stats.declined.people }) },
    { key: "arrivals", value: arrivals, sub: "" },
  ] as const;

  return (
    <dl className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
      {cells.map((cell) => (
        <div key={cell.key} className={cell.key === "approved" ? "bg-ndop p-5 text-snow" : "bg-ink p-5 text-snow"}>
          <dt className="label-mono text-[#a1a1aa]">{t(cell.key)}</dt>
          <dd className="font-display text-6xl font-bold">{cell.value}</dd>
          <dd className="font-mono text-xs text-[#a1a1aa]">{cell.sub}</dd>
        </div>
      ))}
    </dl>
  );
}
