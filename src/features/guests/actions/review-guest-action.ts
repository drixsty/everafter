"use server";

import { revalidatePath } from "next/cache";
import { requireAccess } from "@/features/staff/application/require-access";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { isReviewDecision } from "../domain/guest";
import { createSupabaseGuestDirectory } from "../infrastructure/supabase-guest-directory";

export async function reviewGuestAction(form: FormData): Promise<void> {
  await requireAccess("admin");
  const guestId = form.get("guestId");
  const decision = form.get("decision");
  if (typeof guestId !== "string" || !isReviewDecision(decision)) return;

  const supabase = await createSupabaseServerClient();
  await createSupabaseGuestDirectory(supabase).review(guestId, decision);
  revalidatePath("/[locale]/admin", "layout");
}
