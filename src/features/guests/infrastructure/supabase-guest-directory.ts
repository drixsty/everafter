import "server-only";
import { parseGameAnswers } from "@/features/games/domain/game-answers";
import type { Database } from "@/shared/supabase/database.types";
import type { ServerSupabase } from "@/shared/supabase/server";
import type { Guest } from "../domain/guest";
import type { GuestDirectory } from "../ports/guest-directory";

type GuestRow = Database["public"]["Tables"]["guests"]["Row"];

const toGuest = (row: GuestRow, days: readonly number[]): Guest => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  phone: row.phone,
  email: row.email,
  partySize: row.party_size,
  needsVisaLetter: row.needs_visa_letter,
  dietary: row.dietary,
  message: row.message,
  gameAnswers: parseGameAnswers(row.game_answers),
  status: row.status,
  days,
  createdAt: row.created_at,
});

export const createSupabaseGuestDirectory = (supabase: ServerSupabase): GuestDirectory => ({
  async list() {
    const [guests, days] = await Promise.all([
      supabase.from("guests").select("*").order("created_at", { ascending: false }),
      supabase.from("guest_days").select("guest_id, day_id"),
    ]);
    if (guests.error) throw new Error(guests.error.message);
    if (days.error) throw new Error(days.error.message);

    const daysByGuest = new Map<string, number[]>();
    days.data.forEach(({ guest_id, day_id }) => daysByGuest.set(guest_id, [...(daysByGuest.get(guest_id) ?? []), day_id]));
    return guests.data.map((row) => toGuest(row, (daysByGuest.get(row.id) ?? []).sort()));
  },

  async review(guestId, decision) {
    const { data: claims } = await supabase.auth.getClaims();
    const { error } = await supabase
      .from("guests")
      .update({ status: decision, reviewed_at: new Date().toISOString(), reviewed_by: claims?.claims.sub ?? null })
      .eq("id", guestId);
    if (error) throw new Error(error.message);
  },
});
