import { useTranslations } from "next-intl";
import { MonoLabel } from "@/shared/ui/mono-label";
import { fullName, type Guest } from "../domain/guest";
import { ReviewButtons } from "./review-buttons";
import { StatusBadge } from "./status-badge";

export function GuestList({ guests }: { readonly guests: readonly Guest[] }) {
  const t = useTranslations("admin.rsvp");
  const tCommon = useTranslations("common");

  if (guests.length === 0) return <p className="text-muted">{t("empty")}</p>;

  return (
    <ul className="flex flex-col">
      {guests.map((guest) => (
        <li key={guest.id} className="grid gap-3 border-t border-line py-4 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-medium">{fullName(guest)}</span>
              <StatusBadge status={guest.status} />
              {guest.needsVisaLetter ? <MonoLabel className="text-terre">{t("visa")}</MonoLabel> : null}
            </div>
            <MonoLabel>
              {guest.partySize} · {guest.days.map((day) => tCommon("day", { number: day })).join(" · ")} · {guest.phone}
            </MonoLabel>
            {guest.message ? <p className="text-sm text-zinc">« {guest.message} »</p> : null}
          </div>
          {guest.status === "pending" ? <ReviewButtons guestId={guest.id} /> : null}
        </li>
      ))}
    </ul>
  );
}
