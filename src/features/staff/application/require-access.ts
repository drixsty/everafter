import "server-only";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import type { StaffRole } from "@/shared/supabase/database.types";
import { canAccess, type Area } from "../domain/access-policy";
import { createSupabaseStaffDirectory } from "../infrastructure/supabase-staff-directory";

/** Garde serveur : renvoie vers la connexion si le compte n'a pas le bon rôle. */
export async function requireAccess(area: Area): Promise<StaffRole> {
  const supabase = await createSupabaseServerClient();
  const role = await createSupabaseStaffDirectory(supabase).currentRole();
  if (!role || !canAccess(role, area)) {
    const locale = await getLocale();
    redirect({ href: { pathname: "/admin/login", query: { next: area } }, locale });
  }
  return role as StaffRole;
}
