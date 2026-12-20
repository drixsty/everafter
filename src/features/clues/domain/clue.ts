export const clueIds = [
  "home",
  "programme",
  "voyage",
  "traditions",
  "jeux",
  "infos",
  "rsvp",
  "credits",
] as const;

export type ClueId = (typeof clueIds)[number];

export interface Clue {
  readonly id: ClueId;
  /** Position de la lettre dans le mot secret (les lettres sont mélangées). */
  readonly letterIndex: number;
}

export const isClueId = (value: unknown): value is ClueId =>
  typeof value === "string" && (clueIds as readonly string[]).includes(value);
