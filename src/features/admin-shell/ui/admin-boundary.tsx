import { Suspense, type ReactNode } from "react";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { LoadingFrame } from "./loading-frame";
import { NotConfigured } from "./not-configured";

/**
 * Frontière de chaque page d'admin. Avec Cache Components, les pages sont rendues
 * en parallèle de leur layout : chacune porte donc sa propre frontière Suspense
 * autour de ses accès aux cookies et aux searchParams.
 */
export function AdminBoundary({ children }: { readonly children: ReactNode }) {
  if (!isSupabaseConfigured()) return <NotConfigured />;
  return <Suspense fallback={<LoadingFrame />}>{children}</Suspense>;
}
