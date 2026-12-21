import { z } from "zod";
import { whoPromptIds, type WhoAnswers, type WhoChoice, type WhoPromptId } from "../who-is-who/domain/who-is-who";

/** Réponses aux jeux jointes optionnellement au RSVP. */
export interface SavedQuizResult {
  readonly score: number;
  readonly total: number;
}

export interface SavedGameAnswers {
  readonly quiz?: SavedQuizResult;
  readonly whoIsWho?: WhoAnswers;
}

const whoChoiceSchema = z.enum(["first", "second", "both"] satisfies readonly WhoChoice[]);
const whoPromptSchema = z.enum(whoPromptIds);

const quizResultSchema = z
  .object({
    score: z.number().int().min(0).max(50),
    total: z.number().int().min(1).max(50),
  })
  .refine((value) => value.score <= value.total, { error: "invalid_quiz_score" });

export const gameAnswersSchema = z.object({
  quiz: quizResultSchema.optional(),
  whoIsWho: z.partialRecord(whoPromptSchema, whoChoiceSchema).optional(),
});

/** Nettoie et valide une valeur JSON (string ou objet) provenant du navigateur ou de la base. */
export function parseGameAnswers(raw: unknown): SavedGameAnswers | null {
  if (raw === null || raw === undefined || raw === "") return null;

  let candidate: unknown = raw;
  if (typeof raw === "string") {
    try {
      candidate = JSON.parse(raw);
    } catch {
      return null;
    }
  }

  const parsed = gameAnswersSchema.safeParse(candidate);
  if (!parsed.success) return null;

  const whoEntries = Object.entries(parsed.data.whoIsWho ?? {}).filter(
    (entry): entry is [WhoPromptId, WhoChoice] => entry[1] !== undefined,
  );
  const cleaned: SavedGameAnswers = {
    ...(parsed.data.quiz ? { quiz: parsed.data.quiz } : {}),
    ...(whoEntries.length > 0 ? { whoIsWho: Object.fromEntries(whoEntries) as WhoAnswers } : {}),
  };

  return hasGameAnswers(cleaned) ? cleaned : null;
}

export const hasGameAnswers = (value: SavedGameAnswers | null | undefined): boolean => {
  if (!value) return false;
  const hasQuiz = value.quiz !== undefined;
  const hasWho = Object.values(value.whoIsWho ?? {}).some((choice) => choice !== undefined);
  return hasQuiz || hasWho;
};

export const countSavedWhoAnswers = (value: SavedGameAnswers | null | undefined): number =>
  Object.values(value?.whoIsWho ?? {}).filter((choice) => choice !== undefined).length;
