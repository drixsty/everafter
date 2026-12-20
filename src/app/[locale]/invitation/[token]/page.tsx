import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { weddingDays } from "@/config/wedding";
import { LoadingFrame } from "@/features/admin-shell/ui/loading-frame";
import { invitationPath } from "@/features/invitations/domain/invitation";
import { qrcodeRenderer } from "@/features/invitations/infrastructure/qrcode-renderer";
import { createSupabaseInvitationLookup } from "@/features/invitations/infrastructure/supabase-invitation-repository";
import { InvitationTicket } from "@/features/invitations/ui/invitation-ticket";
import { getPathname } from "@/i18n/navigation";
import { siteUrl } from "@/shared/lib/site-url";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { createSupabaseServerClient } from "@/shared/supabase/server";

/**
 * Page propre à chaque invité : elle n'a pas de coque statique commune.
 * La langue y est lue à la requête, d'où ce segment autorisé à bloquer.
 */
export const instant = false;

interface InvitationPageProps {
  readonly params: Promise<{ locale: string; token: string }>;
}

async function Ticket({ params }: InvitationPageProps) {
  const { token } = await params;
  const t = await getTranslations();
  const locale = await getLocale();
  const view = isSupabaseConfigured()
    ? await createSupabaseInvitationLookup(await createSupabaseServerClient()).findByToken(token)
    : null;
  const day = weddingDays.find((item) => item.id === view?.dayId);

  if (!view || view.revoked || !day) return <p className="text-zinc">{t("invitation.notFound")}</p>;

  const qrSvg = await qrcodeRenderer.toSvg(`${siteUrl()}${getPathname({ href: invitationPath(token), locale })}`);
  return <InvitationTicket view={view} dayLabel={t(`admin.days.${day.code}`)} qrSvg={qrSvg} />;
}

export default function InvitationPage({ params }: InvitationPageProps) {
  return (
    <main className="flex flex-1 items-center justify-center bg-ink p-6">
      <Suspense fallback={<LoadingFrame />}>
        <Ticket params={params} />
      </Suspense>
    </main>
  );
}
