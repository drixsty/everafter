import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { GuestStatus } from "@/shared/supabase/database.types";

const statusDot: Record<GuestStatus, string> = {
  pending: "bg-gold",
  approved: "bg-cobalt",
  declined: "bg-muted",
};

export function StatusBadge({ status }: { readonly status: GuestStatus }) {
  const t = useTranslations("admin.rsvp.status");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]",
        status === "pending" && "bg-champagne text-bronze",
        status === "approved" && "bg-ndop-soft text-cobalt",
        status === "declined" && "bg-ecru text-zinc",
      )}
    >
      <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", statusDot[status])} />
      <span>{t(status)}</span>
    </span>
  );
}
