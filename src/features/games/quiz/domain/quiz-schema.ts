import { parse } from "yaml";
import { z } from "zod";
import type { QuizQuestion } from "./quiz";

const localized = z.object({
  prompt: z.string().trim().min(1),
  options: z.array(z.coerce.string().trim().min(1)).min(2).max(4),
  explanation: z.string().trim().min(1),
});

const question = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, "id en minuscules, chiffres et tirets"),
    answer: z.number().int().min(0),
    fr: localized,
    en: localized,
  })
  .refine((item) => item.fr.options.length === item.en.options.length, {
    message: "Même nombre de réponses en français et en anglais",
  })
  .refine((item) => item.answer < item.fr.options.length, {
    message: "`answer` doit désigner une réponse existante (0 = la première)",
  });

export const quizFileSchema = z
  .object({
    version: z.literal(1),
    shuffle: z.boolean().default(false),
    questions: z.array(question).min(1),
  })
  .refine((file) => new Set(file.questions.map((item) => item.id)).size === file.questions.length, {
    message: "Chaque question doit avoir un `id` unique",
  });

export type QuizFile = z.infer<typeof quizFileSchema>;
export type QuizLocale = "fr" | "en";

/** Lit et valide le YAML ; lève une erreur explicite si le fichier est mal formé. */
export const parseQuizYaml = (source: string): QuizFile => {
  const result = quizFileSchema.safeParse(parse(source));
  if (!result.success) {
    const details = result.error.issues.map((issue) => `• ${issue.path.join(".")} : ${issue.message}`).join("\n");
    throw new Error(`content/quiz.yaml est invalide :\n${details}`);
  }
  return result.data;
};

/** Extrait les questions d'une langue, prêtes pour le jeu. */
export const localizeQuiz = (file: QuizFile, locale: QuizLocale): QuizQuestion[] =>
  file.questions.map((item) => ({
    id: item.id,
    correctIndex: item.answer,
    prompt: item[locale].prompt,
    options: item[locale].options,
    explanation: item[locale].explanation,
  }));
