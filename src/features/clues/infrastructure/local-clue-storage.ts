import { isClueId, type ClueId } from "../domain/clue";
import type { ClueStorage } from "../ports/clue-storage";

const KEY = "everafter:clues:v1";

const readRaw = (): unknown => {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/** Progression gardée dans le navigateur de l'invité. */
export const localClueStorage: ClueStorage = {
  load() {
    const raw = readRaw();
    return Array.isArray(raw) ? raw.filter(isClueId) : [];
  },
  save(found: readonly ClueId[]) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(found));
    } catch {
      // Stockage indisponible (navigation privée) : la partie reste en mémoire.
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // ignoré
    }
  },
};
