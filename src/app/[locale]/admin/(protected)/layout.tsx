import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/features/admin-shell/ui/admin-nav";
import { LoadingFrame } from "@/features/admin-shell/ui/loading-frame";
import { requireAccess } from "@/features/staff/application/require-access";
import { initLocale } from "@/i18n/init-page";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { Container } from "@/shared/ui/container";

export const instant = false;

interface AdminLayoutProps {
  readonly children: ReactNode;
}

/**
 * La garde lit les cookies : elle vit dans une frontière Suspense (Cache Components).
 * {children} est toujours rendu pour satisfaire la validation instant-navigation de Next.js 16 ;
 * lorsque Supabase n'est pas configuré, proxy.ts redirige déjà vers /admin/login.
 */
async function Guarded({ children }: { readonly children: ReactNode }) {
  if (isSupabaseConfigured()) {
    await requireAccess("admin");
  }
  return <>{children}</>;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  await initLocale();

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <AdminNav />
      <main className="flex-1 py-8 sm:py-10">
        <Container className="flex max-w-6xl flex-col gap-8">
          <Suspense fallback={<LoadingFrame />}>
            <Guarded>{children}</Guarded>
          </Suspense>
        </Container>
      </main>
    </div>
  );
}
