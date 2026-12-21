import { parse } from "yaml";
import { z } from "zod";
import { isClueId, type ClueId } from "./clue";

const localizedText = z.object({
  fr: z.string().trim().min(1),
  en: z.string().trim().min(1),
});

const localizedClueText = z.object({
  title: z.string().trim().min(1),
  story: z.string().trim().min(1),
});

const clueItem = z.object({
  id: z.string().refine(isClueId, {
    message: "id d'indice inconnu (attendu : home, programme, voyage, traditions, jeux, infos, rsvp, credits)",
  }),
  letterIndex: z.number().int().min(0),
  fr: localizedClueText,
  en: localizedClueText,
});

export const cluesFileSchema = z
  .object({
    version: z.literal(1),
    secretWord: localizedText,
    reward: localizedText,
    clues: z.array(clueItem).min(1),
  })
  .refine((file) => new Set(file.clues.map((item) => item.id)).size === file.clues.length, {
    message: "Chaque indice doit avoir un `id` unique",
  })
  .refine((file) => new Set(file.clues.map((item) => item.letterIndex)).size === file.clues.length, {
    message: "Chaque indice doit avoir un `letterIndex` unique",
  })
  .refine(
    (file) => file.clues.every((item) => item.letterIndex < file.clues.length),
    {
      message: "Chaque `letterIndex` doit être compris entre 0 et le nombre d'indices - 1",
    },
  )
  .refine((file) => file.secretWord.fr.length === file.clues.length, {
    message: "`secretWord.fr` doit contenir exactement autant de lettres que d'indices",
  })
  .refine((file) => file.secretWord.en.length === file.clues.length, {
    message: "`secretWord.en` doit contenir exactement autant de lettres que d'indices",
  });

export type CluesFile = z.infer<typeof cluesFileSchema>;
export type CluesLocale = "fr" | "en";

export interface LocalizedClue {
  readonly id: ClueId;
  readonly letterIndex: number;
  readonly title: string;
  readonly story: string;
}

export interface LocalizedCluesConfig {
  readonly secretWord: string;
  readonly reward: string;
  readonly items: readonly LocalizedClue[];
}

/** Lit et valide le YAML ; lève une erreur explicite si le fichier est mal formé. */
export const parseCluesYaml = (source: string): CluesFile => {
  const result = cluesFileSchema.safeParse(parse(source));
  if (!result.success) {
    const details = result.error.issues.map((issue) => `• ${issue.path.join(".")} : ${issue.message}`).join("\n");
    throw new Error(`content/clues.yaml est invalide :\n${details}`);
  }
  return result.data;
};

/** Extrait la chasse aux indices d'une langue, prête pour le site. */
export const localizeClues = (file: CluesFile, locale: CluesLocale): LocalizedCluesConfig => ({
  secretWord: file.secretWord[locale],
  reward: file.reward[locale],
  items: file.clues.map((item) => ({
    id: item.id as ClueId,
    letterIndex: item.letterIndex,
    title: item[locale].title,
    story: item[locale].story,
  })),
});
