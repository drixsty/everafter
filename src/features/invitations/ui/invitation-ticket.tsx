import { getTranslations } from "next-intl/server";
import { invitationTemplate, type TemplateZone } from "@/config/invitation-template";
import { yamlWeddingSource } from "@/features/wedding/infrastructure/yaml-wedding-source";
import { initLocale } from "@/i18n/init-page";
import { Ligne } from "@/shared/ui/ligne";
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
  const locale = await initLocale();
  const [t, wedding] = await Promise.all([
    getTranslations("invitation"),
    yamlWeddingSource.load(locale),
  ]);
  const seat = view.tableLabel ? `${t("table")} ${view.tableLabel} · ${t("seat")} ${view.seatNumber}` : t("free");
  const { background, aspectRatio, zones } = invitationTemplate;

  if (background) {
    return (
      <div
        className="relative w-full max-w-sm overflow-hidden rounded-[24px] bg-cover bg-center shadow-2xl"
        style={{ aspectRatio, backgroundImage: `url(${background})` }}
      >
        <p className="absolute text-center text-2xl font-bold tracking-[-0.02em]" style={zoneStyle(zones.guest)}>
          {view.guestName}
        </p>
        <p className="absolute text-center font-mono text-xs uppercase" style={zoneStyle(zones.day)}>
          {dayLabel}
        </p>
        <p className="absolute text-center font-mono text-xs uppercase" style={zoneStyle(zones.seat)}>
          {seat}
        </p>
        <div className="absolute" style={zoneStyle(zones.qr)}>
          <QrImage svg={qrSvg} />
        </div>
      </div>
    );
  }

  return (
    <article
      className="flex w-full max-w-sm flex-col gap-5 rounded-[24px] bg-paper p-7 text-ink shadow-[0_28px_70px_-24px_rgba(0,0,0,0.55)] ring-1 ring-white/10"
      style={{ aspectRatio }}
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ecru px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-zinc">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
          <span>{t("title")}</span>
        </span>
        <span className="text-sm font-bold tracking-[-0.02em] text-ink">{wedding.couple.initials}</span>
      </div>

      <div className="flex flex-col gap-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{t("guest")}</span>
        <p className="title-display text-3xl text-ink">{view.guestName}</p>
      </div>

      <Ligne tone="ink" />

      <dl className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-0.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{t("day")}</dt>
          <dd className="text-sm font-semibold text-ink">{dayLabel}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{t("table")}</dt>
          <dd className="text-sm font-semibold text-ink">{seat}</dd>
        </div>
      </dl>

      <div className="mx-auto w-44 rounded-2xl bg-cream p-3 ring-1 ring-ink/8">
        <QrImage svg={qrSvg} />
      </div>

      <p className="mt-auto text-center text-xs leading-relaxed text-zinc">{t("personal")}</p>
    </article>
  );
}
