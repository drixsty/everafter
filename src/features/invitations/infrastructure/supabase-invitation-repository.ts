import "server-only";
import type { ServerSupabase } from "@/shared/supabase/server";
import type { InvitationCatalog, InvitationIssuer, InvitationLookup } from "../ports/invitation-repository";

export const createSupabaseInvitationIssuer = (supabase: ServerSupabase): InvitationIssuer => ({
  async issue(guestId, dayId) {
    const { data, error } = await supabase.rpc("issue_invitation", { p_guest_id: guestId, p_day_id: dayId });
    if (error) throw new Error(error.message);
    const row = data?.[0];
    if (!row) throw new Error("server");
    return { id: row.id, token: row.token };
  },
  async revoke(invitationId) {
    const { error } = await supabase.from("invitations").update({ revoked: true }).eq("id", invitationId);
    if (error) throw new Error(error.message);
  },
});

export const createSupabaseInvitationCatalog = (supabase: ServerSupabase): InvitationCatalog => ({
  async listActive(dayId) {
    const { data, error } = await supabase
      .from("invitations")
      .select("id, guest_id, day_id, token, sent_at")
      .eq("day_id", dayId)
      .eq("revoked", false);
    if (error) throw new Error(error.message);
    return data.map((row) => ({
      id: row.id,
      guestId: row.guest_id,
      dayId: row.day_id,
      token: row.token,
      sentAt: row.sent_at,
    }));
  },
});

export const createSupabaseInvitationLookup = (supabase: ServerSupabase): InvitationLookup => ({
  async findByToken(token) {
    const { data, error } = await supabase.rpc("get_invitation", { p_token: token });
    const row = data?.[0];
    if (error || !row) return null;
    return {
      guestName: row.guest_name,
      dayId: row.day_id,
      tableLabel: row.table_label,
      seatNumber: row.seat_number,
      revoked: row.revoked,
    };
  },
});
