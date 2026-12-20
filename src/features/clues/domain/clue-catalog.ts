import type { Clue } from "./clue";

/**
 * Un indice par chapitre. letterIndex mélange l'ordre des lettres :
 * l'invité doit remettre le mot secret dans l'ordre lui-même.
 */
export const clueCatalog: readonly Clue[] = [
  { id: "home", letterIndex: 3 },
  { id: "programme", letterIndex: 0 },
  { id: "voyage", letterIndex: 6 },
  { id: "traditions", letterIndex: 1 },
  { id: "jeux", letterIndex: 7 },
  { id: "infos", letterIndex: 4 },
  { id: "rsvp", letterIndex: 2 },
  { id: "credits", letterIndex: 5 },
];
