"use client";

import { parseGameAnswers, type SavedGameAnswers } from "../domain/game-answers";
import type { GameAnswersStore } from "../ports/game-storage";
import type { WhoAnswers } from "../who-is-who/domain/who-is-who";

const STORAGE_KEY = "everafter.gameAnswers";
export const GAME_ANSWERS_EVENT = "everafter:games-updated";

export function loadGameAnswers(): SavedGameAnswers | null {
  if (typeof window === "undefined") return null;
  try {
    return parseGameAnswers(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function writeGameAnswers(next: SavedGameAnswers | null): void {
  if (typeof window === "undefined") return;
  try {
    if (next) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    window.dispatchEvent(new CustomEvent(GAME_ANSWERS_EVENT));
  } catch {
    // Stockage indisponible (mode privé strict) : le site reste fonctionnel.
  }
}

export function saveQuizScore(score: number, total: number): void {
  const current = loadGameAnswers() ?? {};
  writeGameAnswers(parseGameAnswers({ ...current, quiz: { score, total } }));
}

export function clearQuizScore(): void {
  const current = loadGameAnswers();
  if (!current) return;
  const rest: SavedGameAnswers = current.whoIsWho ? { whoIsWho: current.whoIsWho } : {};
  writeGameAnswers(parseGameAnswers(rest));
}

export function saveWhoAnswers(whoIsWho: WhoAnswers): void {
  const current = loadGameAnswers() ?? {};
  writeGameAnswers(parseGameAnswers({ ...current, whoIsWho }));
}

export function clearWhoAnswers(): void {
  const current = loadGameAnswers();
  if (!current) return;
  const rest: SavedGameAnswers = current.quiz ? { quiz: current.quiz } : {};
  writeGameAnswers(parseGameAnswers(rest));
}

export const localGameStorage: GameAnswersStore = {
  load: loadGameAnswers,
  saveQuiz: saveQuizScore,
  clearQuiz: clearQuizScore,
  saveWho: saveWhoAnswers,
  clearWho: clearWhoAnswers,
  subscribe(listener) {
    if (typeof window === "undefined") return () => {};
    window.addEventListener(GAME_ANSWERS_EVENT, listener);
    return () => window.removeEventListener(GAME_ANSWERS_EVENT, listener);
  },
};
