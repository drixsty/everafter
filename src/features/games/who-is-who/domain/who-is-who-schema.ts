import { parse } from "yaml";
import { z } from "zod";
import type { WhoPrompt } from "./who-is-who";

const localized = z.object({
  prompt: z.string().trim().min(1),
});

const question = z.object({
  id: z.string().regex(/^[a-zA-Z0-9-]+$/, "id en lettres, chiffres et tirets"),
  fr: localized,
  en: localized,
});

export const whoIsWhoFileSchema = z
  .object({
    version: z.literal(1),
    shuffle: z.boolean().default(false),
    questions: z.array(question).min(1),
  })
  .refine((file) => new Set(file.questions.map((item) => item.id)).size === file.questions.length, {
    message: "Chaque question doit avoir un `id` unique",
  });

export type WhoIsWhoFile = z.infer<typeof whoIsWhoFileSchema>;
export type WhoIsWhoLocale = "fr" | "en";

/** Lit et valide le YAML ; lève une erreur explicite si le fichier est mal formé. */
export const parseWhoIsWhoYaml = (source: string): WhoIsWhoFile => {
  const result = whoIsWhoFileSchema.safeParse(parse(source));
  if (!result.success) {
    const details = result.error.issues.map((issue) => `• ${issue.path.join(".")} : ${issue.message}`).join("\n");
    throw new Error(`content/who-is-who.yaml est invalide :\n${details}`);
  }
  return result.data;
};

/** Extrait les questions d'une langue, prêtes pour le jeu et l'administration. */
export const localizeWhoIsWho = (file: WhoIsWhoFile, locale: WhoIsWhoLocale): WhoPrompt[] =>
  file.questions.map((item) => ({
    id: item.id,
    prompt: item[locale].prompt,
  }));
