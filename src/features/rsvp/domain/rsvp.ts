import { z } from "zod";
import { createGameAnswersSchema } from "@/features/games/domain/game-answers";

/** Codes d'erreur = clés de traduction sous rsvp.errors. */
export type RsvpErrorCode = "required" | "email" | "phone" | "days" | "partySize";

const required = z.string().trim().min(1, { error: "required" });

export const createRsvpSchema = (allowedWhoIds?: readonly string[]) =>
  z.object({
    firstName: required.max(80),
    lastName: required.max(80),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 ()-]{6,30}$/, { error: "phone" }),
    email: z.union([z.literal(""), z.email({ error: "email" })]).optional(),
    partySize: z.coerce
      .number({ error: "partySize" })
      .int()
      .min(1, { error: "partySize" })
      .max(10, { error: "partySize" }),
    days: z.array(z.coerce.number().int().min(1).max(3)).min(1, { error: "days" }),
    needsVisaLetter: z.boolean(),
    dietary: z.string().trim().max(300).optional(),
    message: z.string().trim().max(1000).optional(),
    locale: z.enum(["fr", "en"]),
    gameAnswers: createGameAnswersSchema(allowedWhoIds).nullable().optional(),
  });

export const rsvpSchema = createRsvpSchema();

export type RsvpInput = z.infer<typeof rsvpSchema>;

export type RsvpFieldErrors = Partial<Record<keyof RsvpInput, RsvpErrorCode>>;

const knownCodes: readonly RsvpErrorCode[] = ["required", "email", "phone", "days", "partySize"];

/** Ramène les erreurs zod à un code par champ. */
export const toFieldErrors = (error: z.ZodError): RsvpFieldErrors =>
  error.issues.reduce<RsvpFieldErrors>((acc, issue) => {
    const field = issue.path[0] as keyof RsvpInput;
    const code = knownCodes.find((item) => item === issue.message) ?? "required";
    return acc[field] ? acc : { ...acc, [field]: code };
  }, {});
