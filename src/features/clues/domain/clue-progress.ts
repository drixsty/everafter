import type { Clue, ClueId } from "./clue";

/** Règles pures de la chasse aux indices : aucune dépendance au navigateur. */
export const markFound = (found: readonly ClueId[], id: ClueId): readonly ClueId[] =>
  found.includes(id) ? found : [...found, id];

export const isComplete = (found: readonly ClueId[], catalog: readonly Clue[]): boolean =>
  catalog.every((clue) => found.includes(clue.id));

export const letterFor = (clue: Clue, secretWord: string): string =>
  secretWord.charAt(clue.letterIndex).toUpperCase();

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z]/gi, "")
    .toUpperCase();

export const matchesSecret = (attempt: string, secretWord: string): boolean =>
  normalize(attempt) === normalize(secretWord);
