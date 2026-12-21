"use server";

import { parseGameAnswers } from "@/features/games/domain/game-answers";
import { yamlWhoIsWhoSource } from "@/features/games/who-is-who/infrastructure/yaml-who-is-who-source";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { submitRsvp } from "../application/submit-rsvp";
import type { RsvpFieldErrors } from "../domain/rsvp";
import { createSupabaseRsvpWriter } from "../infrastructure/supabase-rsvp-writer";

export interface RsvpSummary {
  readonly firstName: string;
  readonly lastName: string;
  readonly partySize: number;
  readonly days: readonly number[];
  readonly phone: string;
  readonly needsVisaLetter: boolean;
  readonly hasQuiz: boolean;
  readonly quizScore?: number;
  readonly quizTotal?: number;
  readonly whoCount: number;
}

export type RsvpFormState =
  | { readonly status: "idle" }
  | { readonly status: "success"; readonly summary: RsvpSummary }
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

const fromFormData = (form: FormData, allowedWhoIds?: readonly string[]) => ({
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
  gameAnswers: parseGameAnswers(form.get("gameAnswers"), allowedWhoIds),
});

/** Point d'entrée : FormData → cas d'usage → état du formulaire. */
export async function submitRsvpAction(previous: RsvpFormState, form: FormData): Promise<RsvpFormState> {
  if (!isSupabaseConfigured()) return { status: "error", reason: "unavailable" };

  const locale = form.get("locale") === "en" ? "en" : "fr";
  const whoConfig = await yamlWhoIsWhoSource.load(locale);
  const allowedWhoIds = whoConfig.questions.map((question) => question.id);

  const supabase = await createSupabaseServerClient();
  const payload = fromFormData(form, allowedWhoIds);
  const outcome = await submitRsvp(createSupabaseRsvpWriter(supabase), allowedWhoIds)(payload);

  if ("status" in outcome) {
    const attempt = previous.status === "invalid" ? previous.attempt + 1 : 1;
    return { ...outcome, values: toDraft(form), attempt };
  }
  if (!outcome.ok) return { status: "error", reason: "server" };

  const gameAnswers = payload.gameAnswers;
  const whoCount = Object.values(gameAnswers?.whoIsWho ?? {}).filter(Boolean).length;
  return {
    status: "success",
    summary: {
      firstName: String(payload.firstName ?? "").trim(),
      lastName: String(payload.lastName ?? "").trim(),
      partySize: Number(payload.partySize ?? 1),
      days: payload.days.map(Number).filter((d) => d >= 1 && d <= 3).sort((a, b) => a - b),
      phone: String(payload.phone ?? "").trim(),
      needsVisaLetter: Boolean(payload.needsVisaLetter),
      hasQuiz: Boolean(gameAnswers?.quiz),
      quizScore: gameAnswers?.quiz?.score,
      quizTotal: gameAnswers?.quiz?.total,
      whoCount,
    },
  };
}
