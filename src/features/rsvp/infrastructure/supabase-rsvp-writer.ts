import "server-only";
import type { ServerSupabase } from "@/shared/supabase/server";
import type { RsvpInput } from "../domain/rsvp";
import type { RsvpWriter } from "../ports/rsvp-writer";

/** Adaptateur Supabase : une seule fonction SQL atomique, l'invité ne lit rien. */
export const createSupabaseRsvpWriter = (supabase: ServerSupabase): RsvpWriter => ({
  async submit(input: RsvpInput) {
    const { error } = await supabase.rpc("submit_rsvp", {
      p_first_name: input.firstName,
      p_last_name: input.lastName,
      p_phone: input.phone,
      p_email: input.email || null,
      p_locale: input.locale,
      p_party_size: input.partySize,
      p_needs_visa_letter: input.needsVisaLetter,
      p_dietary: input.dietary || null,
      p_message: input.message || null,
      p_days: input.days,
      p_game_answers: input.gameAnswers ?? null,
    });
    if (error) throw new Error(error.message);
  },
});
