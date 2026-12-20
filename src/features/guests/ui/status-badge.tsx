import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { GuestStatus } from "@/shared/supabase/database.types";

export function StatusBadge({ status }: { readonly status: GuestStatus }) {
  const t = useTranslations("admin.rsvp.status");
  return (
    <span
      className={cn(
        "label-mono inline-block px-2 py-1",
        status === "pending" && "bg-snow text-ink",
        status === "approved" && "bg-ndop text-snow",
        status === "declined" && "bg-ink text-snow",
      )}
    >
      {t(status)}
    </span>
  );
}
