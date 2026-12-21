import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { couple, weddingDays } from "@/config/wedding";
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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("invitation");
  return {
    title: `${t("title")} · ${couple.first} & ${couple.second}`,
    description: t("personal"),
  };
}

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

  if (!view || view.revoked || !day) {
    return (
      <p className="rounded-[24px] bg-white/8 px-6 py-4 text-center text-sm text-paper/85 ring-1 ring-white/15">
        {t("invitation.notFound")}
      </p>
    );
  }

  const qrSvg = await qrcodeRenderer.toSvg(`${siteUrl()}${getPathname({ href: invitationPath(token), locale })}`);
  return <InvitationTicket view={view} dayLabel={t(`wedding.days.${day.code}`)} qrSvg={qrSvg} />;
}

export default function InvitationPage({ params }: InvitationPageProps) {
  return (
    <main className="relative flex min-h-dvh flex-1 items-center justify-center overflow-hidden bg-midnight p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 55% at 18% 20%, rgba(39,85,230,0.18), transparent 65%), radial-gradient(ellipse 55% 45% at 86% 84%, rgba(199,109,69,0.12), transparent 65%)",
        }}
      />
      <div className="relative z-10 flex w-full justify-center">
        <Suspense fallback={<LoadingFrame />}>
          <Ticket params={params} />
        </Suspense>
      </div>
    </main>
  );
}
