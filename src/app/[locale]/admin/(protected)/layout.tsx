import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/features/admin-shell/ui/admin-nav";
import { LoadingFrame } from "@/features/admin-shell/ui/loading-frame";
import { NotConfigured } from "@/features/admin-shell/ui/not-configured";
import { requireAccess } from "@/features/staff/application/require-access";
import { initLocale } from "@/i18n/init-page";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { Container } from "@/shared/ui/container";

interface AdminLayoutProps {
  readonly children: ReactNode;
}

/** La garde lit les cookies : elle vit dans une frontière Suspense (Cache Components). */
async function Guarded({ children }: { readonly children: ReactNode }) {
  await requireAccess("admin");
  return <>{children}</>;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  await initLocale();

  return (
    <>
      <AdminNav />
      <main className="flex-1 py-12">
        <Container className="flex flex-col gap-10">
          {isSupabaseConfigured() ? (
            <Suspense fallback={<LoadingFrame />}>
              <Guarded>{children}</Guarded>
            </Suspense>
          ) : (
            <NotConfigured />
          )}
        </Container>
      </main>
    </>
  );
}
