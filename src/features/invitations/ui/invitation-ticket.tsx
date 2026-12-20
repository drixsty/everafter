import { getTranslations } from "next-intl/server";
import { invitationTemplate, type TemplateZone } from "@/config/invitation-template";
import { couple } from "@/config/wedding";
import { Ligne } from "@/shared/ui/ligne";
import { MonoLabel } from "@/shared/ui/mono-label";
import type { InvitationView } from "../domain/invitation";

interface InvitationTicketProps {
  readonly view: InvitationView;
  readonly dayLabel: string;
  readonly qrSvg: string;
}

const zoneStyle = (zone: TemplateZone) => ({ top: `${zone.top}%`, left: `${zone.left}%`, width: `${zone.width}%` });

/** Le QR code est généré par la librairie qrcode à partir d'une URL : contenu de confiance. */
const QrImage = ({ svg }: { readonly svg: string }) => (
  <div className="aspect-square w-full [&_svg]:h-full [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
);

export async function InvitationTicket({ view, dayLabel, qrSvg }: InvitationTicketProps) {
  const t = await getTranslations("invitation");
  const seat = view.tableLabel ? `${t("table")} ${view.tableLabel} · ${t("seat")} ${view.seatNumber}` : t("free");
  const { background, aspectRatio, zones } = invitationTemplate;

  if (background) {
    return (
      <div className="relative w-full max-w-sm bg-cover bg-center" style={{ aspectRatio, backgroundImage: `url(${background})` }}>
        <p className="absolute text-center font-serif text-2xl" style={zoneStyle(zones.guest)}>{view.guestName}</p>
        <p className="absolute text-center font-mono text-xs uppercase" style={zoneStyle(zones.day)}>{dayLabel}</p>
        <p className="absolute text-center font-mono text-xs uppercase" style={zoneStyle(zones.seat)}>{seat}</p>
        <div className="absolute" style={zoneStyle(zones.qr)}>
          <QrImage svg={qrSvg} />
        </div>
      </div>
    );
  }

  return (
    <article className="flex w-full max-w-sm flex-col gap-6 border border-ink bg-ecru p-8" style={{ aspectRatio }}>
      <div className="flex items-center justify-between">
        <MonoLabel className="text-ink">{t("title")}</MonoLabel>
        <span className="font-serif text-lg text-ndop">{couple.initials}</span>
      </div>
      <div className="flex flex-col gap-1">
        <MonoLabel>{t("guest")}</MonoLabel>
        <p className="font-serif text-3xl">{view.guestName}</p>
      </div>
      <Ligne tone="ndop" />
      <dl className="grid grid-cols-2 gap-3">
        <div>
          <dt className="label-mono">{t("day")}</dt>
          <dd className="font-display text-xl font-bold uppercase">{dayLabel}</dd>
        </div>
        <div>
          <dt className="label-mono">{t("table")}</dt>
          <dd className="font-display text-xl font-bold uppercase">{seat}</dd>
        </div>
      </dl>
      <div className="mx-auto w-40">
        <QrImage svg={qrSvg} />
      </div>
      <p className="text-center text-xs text-muted">{t("personal")}</p>
    </article>
  );
}
