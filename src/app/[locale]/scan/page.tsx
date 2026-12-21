import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { couple } from "@/config/wedding";
import { ScannerPanel } from "@/features/access-control/ui/scanner-panel";
import { LoadingFrame } from "@/features/admin-shell/ui/loading-frame";
import { NotConfigured } from "@/features/admin-shell/ui/not-configured";
import { requireAccess } from "@/features/staff/application/require-access";
import { initLocale } from "@/i18n/init-page";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { Container } from "@/shared/ui/container";

async function GuardedScanner() {
  if (!isSupabaseConfigured()) return <NotConfigured />;
  await requireAccess("scan");
  return <ScannerPanel />;
}

export default async function ScanPage() {
  await initLocale();
  const t = await getTranslations("scan");

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <header className="border-b border-white/10 bg-midnight text-paper">
        <Container size="text" className="flex max-w-2xl items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="h-2 w-2 rounded-full bg-sage" />
            <span className="signature text-base tracking-[0.06em] text-paper">Lonside Studio</span>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper/80">
            {couple.initials} · QR
          </span>
        </Container>
      </header>

      <main className="flex-1 py-8 sm:py-10">
        <Container size="text" className="flex max-w-2xl flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              {couple.first} &amp; {couple.second}
            </span>
            <h1 className="title-display text-3xl text-ink sm:text-4xl">{t("title")}</h1>
          </div>
          <Suspense fallback={<LoadingFrame />}>
            <GuardedScanner />
          </Suspense>
        </Container>
      </main>
    </div>
  );
}
