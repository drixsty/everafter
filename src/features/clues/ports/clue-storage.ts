import type { ClueId } from "../domain/clue";

/** Port de persistance : l'UI ne connaît que ce contrat (inversion de dépendance). */
export interface ClueStorage {
  load(): readonly ClueId[];
  save(found: readonly ClueId[]): void;
  clear(): void;
}
