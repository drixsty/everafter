import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { ScannerPanel } from "@/features/access-control/ui/scanner-panel";
import { LoadingFrame } from "@/features/admin-shell/ui/loading-frame";
import { NotConfigured } from "@/features/admin-shell/ui/not-configured";
import { requireAccess } from "@/features/staff/application/require-access";
import { initLocale } from "@/i18n/init-page";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { Container } from "@/shared/ui/container";
import { MonoLabel } from "@/shared/ui/mono-label";

async function GuardedScanner() {
  await requireAccess("scan");
  return <ScannerPanel />;
}

export default async function ScanPage() {
  await initLocale();
  const t = await getTranslations("scan");

  return (
    <main className="flex-1 py-10">
      <Container size="text" className="flex flex-col gap-8">
        <MonoLabel>Everafter · Lonside Studio</MonoLabel>
        <h1 className="title-display text-5xl">{t("title")}</h1>
        {isSupabaseConfigured() ? (
          <Suspense fallback={<LoadingFrame />}>
            <GuardedScanner />
          </Suspense>
        ) : (
          <NotConfigured />
        )}
      </Container>
    </main>
  );
}
