"use server";

import { isSupabaseConfigured } from "@/shared/supabase/env";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { submitRsvp } from "../application/submit-rsvp";
import type { RsvpFieldErrors } from "../domain/rsvp";
import { createSupabaseRsvpWriter } from "../infrastructure/supabase-rsvp-writer";

export type RsvpFormState =
  | { readonly status: "idle" }
  | { readonly status: "success" }
  | {
      readonly status: "invalid";
      readonly fieldErrors: RsvpFieldErrors;
      /** Valeurs saisies, renvoyées pour que l'invité ne retape rien. */
      readonly values: RsvpDraft;
      readonly attempt: number;
    }
  | { readonly status: "error"; readonly reason: "server" | "unavailable" };

export interface RsvpDraft {
  readonly text: Readonly<Record<string, string>>;
  readonly days: readonly string[];
  readonly needsVisaLetter: boolean;
}

const textFields = ["firstName", "lastName", "phone", "email", "partySize", "dietary", "message"] as const;

const toDraft = (form: FormData): RsvpDraft => ({
  text: Object.fromEntries(textFields.map((field) => [field, String(form.get(field) ?? "")])),
  days: form.getAll("days").map(String),
  needsVisaLetter: form.get("needsVisaLetter") === "on",
});

const fromFormData = (form: FormData) => ({
  firstName: form.get("firstName"),
  lastName: form.get("lastName"),
  phone: form.get("phone"),
  email: form.get("email") ?? "",
  partySize: form.get("partySize"),
  days: form.getAll("days"),
  needsVisaLetter: form.get("needsVisaLetter") === "on",
  dietary: form.get("dietary") ?? undefined,
  message: form.get("message") ?? undefined,
  locale: form.get("locale"),
});

/** Point d'entrée : FormData → cas d'usage → état du formulaire. */
export async function submitRsvpAction(previous: RsvpFormState, form: FormData): Promise<RsvpFormState> {
  if (!isSupabaseConfigured()) return { status: "error", reason: "unavailable" };

  const supabase = await createSupabaseServerClient();
  const outcome = await submitRsvp(createSupabaseRsvpWriter(supabase))(fromFormData(form));

  if ("status" in outcome) {
    const attempt = previous.status === "invalid" ? previous.attempt + 1 : 1;
    return { ...outcome, values: toDraft(form), attempt };
  }
  return outcome.ok ? { status: "success" } : { status: "error", reason: "server" };
}
