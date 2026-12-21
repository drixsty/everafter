"use client";

import { useEffect, useState } from "react";
import type { SavedGameAnswers } from "../domain/game-answers";
import { localGameStorage } from "../infrastructure/local-game-storage";
import type { GameAnswersStore } from "../ports/game-storage";

/** Hook client synchronisé avec un store injecté (localGameStorage par défaut). */
export function useGameAnswers(
  store: GameAnswersStore = localGameStorage,
  allowedWhoIds?: readonly string[],
): SavedGameAnswers | null {
  const [gameAnswers, setGameAnswers] = useState<SavedGameAnswers | null>(null);

  useEffect(() => {
    const sync = () => setGameAnswers(store.load(allowedWhoIds));
    sync();
    return store.subscribe(sync);
  }, [store, allowedWhoIds]);

  return gameAnswers;
}
