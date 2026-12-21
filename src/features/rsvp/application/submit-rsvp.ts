import { fail, ok, type Result } from "@/shared/lib/result";
import { createRsvpSchema, toFieldErrors, type RsvpFieldErrors } from "../domain/rsvp";
import type { RsvpWriter } from "../ports/rsvp-writer";

export type SubmitRsvpOutcome =
  | { readonly status: "invalid"; readonly fieldErrors: RsvpFieldErrors }
  | Result<null, "server">;

/** Cas d'usage : valider puis enregistrer une réponse, en attente de validation. */
export const submitRsvp =
  (writer: RsvpWriter, allowedWhoIds?: readonly string[]) =>
  async (raw: unknown): Promise<SubmitRsvpOutcome> => {
    const parsed = createRsvpSchema(allowedWhoIds).safeParse(raw);
    if (!parsed.success) return { status: "invalid", fieldErrors: toFieldErrors(parsed.error) };

    try {
      await writer.submit(parsed.data);
      return ok(null);
    } catch {
      return fail("server");
    }
  };
