"use server";

import { getLocale } from "next-intl/server";
import { z } from "zod";
import { redirect } from "@/i18n/navigation";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { canAccess } from "../domain/access-policy";
import { createSupabaseStaffDirectory } from "../infrastructure/supabase-staff-directory";

export type SignInState = { readonly error: "credentials" | "forbidden" | "unavailable" | null };

const credentials = z.object({ email: z.email(), password: z.string().min(1) });

export async function signInAction(_previous: SignInState, form: FormData): Promise<SignInState> {
  if (!isSupabaseConfigured()) return { error: "unavailable" };
  const parsed = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "credentials" };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "credentials" };

  const role = await createSupabaseStaffDirectory(supabase).currentRole();
  if (!role) {
    await supabase.auth.signOut();
    return { error: "forbidden" };
  }

  const wantsScan = form.get("next") === "scan";
  const locale = await getLocale();
  redirect({ href: wantsScan || !canAccess(role, "admin") ? "/scan" : "/admin", locale });
  return { error: null };
}
