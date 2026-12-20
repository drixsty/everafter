"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAccess } from "@/features/staff/application/require-access";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { issueInvitation } from "../application/issue-invitation";
import { createSupabaseInvitationIssuer } from "../infrastructure/supabase-invitation-repository";

const issueSchema = z.object({ guestId: z.uuid(), dayId: z.coerce.number().int().min(1).max(3) });

const refresh = () => revalidatePath("/[locale]/admin/invitations", "page");

export async function issueInvitationAction(form: FormData): Promise<void> {
  await requireAccess("admin");
  const parsed = issueSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const issuer = createSupabaseInvitationIssuer(await createSupabaseServerClient());
  await issueInvitation(issuer)(parsed.data.guestId, parsed.data.dayId);
  refresh();
}

export async function revokeInvitationAction(form: FormData): Promise<void> {
  await requireAccess("admin");
  const id = z.uuid().safeParse(form.get("invitationId"));
  if (!id.success) return;
  await createSupabaseInvitationIssuer(await createSupabaseServerClient()).revoke(id.data);
  refresh();
}
