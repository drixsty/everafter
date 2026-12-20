import { useTranslations } from "next-intl";
import { buttonClasses } from "@/shared/ui/button";
import { MonoLabel } from "@/shared/ui/mono-label";
import { issueInvitationAction, revokeInvitationAction } from "../actions/invitation-actions";
import { whatsappLink } from "../domain/whatsapp-link";

interface InvitationRowProps {
  readonly guest: { readonly id: string; readonly name: string; readonly phone: string };
  readonly dayId: number;
  readonly dayLabel: string;
  readonly seatLabel: string | null;
  readonly needsSeat: boolean;
  readonly invitation: { readonly id: string; readonly url: string } | null;
}

export function InvitationRow({ guest, dayId, dayLabel, seatLabel, needsSeat, invitation }: InvitationRowProps) {
  const t = useTranslations("admin.invitations");
  const blocked = needsSeat && !seatLabel;

  return (
    <li className="grid gap-3 border-t border-line py-4 md:grid-cols-[1fr_auto] md:items-center">
      <div className="flex flex-col gap-1">
        <span className="font-medium">{guest.name}</span>
        <MonoLabel>{seatLabel ?? (blocked ? t("missingSeat") : "—")}</MonoLabel>
      </div>
      <div className="flex flex-wrap gap-2">
        <form action={issueInvitationAction}>
          <input type="hidden" name="guestId" value={guest.id} />
          <input type="hidden" name="dayId" value={dayId} />
          <button disabled={blocked} className={buttonClasses(invitation ? "ghost" : "ink", "min-h-9 px-3")}>
            {invitation ? t("regenerate") : t("generate")}
          </button>
        </form>
        {invitation ? (
          <>
            <a href={invitation.url} target="_blank" rel="noreferrer" className={buttonClasses("ghost", "min-h-9 px-3")}>
              {t("open")}
            </a>
            <a
              href={whatsappLink(guest.phone, t("message", { name: guest.name, day: dayLabel, url: invitation.url }))}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses("ndop", "min-h-9 px-3")}
            >
              {t("whatsapp")}
            </a>
            <form action={revokeInvitationAction}>
              <input type="hidden" name="invitationId" value={invitation.id} />
              <button className={buttonClasses("ghost", "min-h-9 px-3")}>{t("revoke")}</button>
            </form>
          </>
        ) : null}
      </div>
    </li>
  );
}
