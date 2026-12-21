"use client";

import { z } from "zod";
import { parseGameAnswers, type SavedGameAnswers } from "../domain/game-answers";
import type { GameAnswersStore } from "../ports/game-storage";
import type { WhoAnswers, WhoChoice } from "../who-is-who/domain/who-is-who";

const STORAGE_KEY = "everafter.gameAnswers";
export const GAME_ANSWERS_EVENT = "everafter:games-updated";

const storedAnswersSchema = z.object({
  quiz: z
    .object({
      score: z.number().int().min(0).max(50),
      total: z.number().int().min(1).max(50),
    })
    .refine((v) => v.score <= v.total)
    .optional(),
  whoIsWho: z
    .record(
      z.string().regex(/^[a-zA-Z0-9-]+$/),
      z.enum(["first", "second", "both"] satisfies readonly WhoChoice[]),
    )
    .optional(),
});

function readRawStored(): SavedGameAnswers | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = storedAnswersSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

export function loadGameAnswers(allowedWhoIds?: readonly string[]): SavedGameAnswers | null {
  if (typeof window === "undefined") return null;
  if (allowedWhoIds) {
    try {
      return parseGameAnswers(window.localStorage.getItem(STORAGE_KEY), allowedWhoIds);
    } catch {
      return null;
    }
  }
  return readRawStored();
}

function writeGameAnswers(next: SavedGameAnswers | null): void {
  if (typeof window === "undefined") return;
  try {
    if (next && (next.quiz || (next.whoIsWho && Object.keys(next.whoIsWho).length > 0))) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    window.dispatchEvent(new CustomEvent(GAME_ANSWERS_EVENT));
  } catch {
    // Stockage indisponible (mode privé strict) : le site reste fonctionnel.
  }
}

export function saveQuizScore(
  score: number,
  total: number,
  allowedWhoIds?: readonly string[],
): void {
  const current = readRawStored() ?? {};
  const next: SavedGameAnswers = { ...current, quiz: { score, total } };
  writeGameAnswers(allowedWhoIds ? parseGameAnswers(next, allowedWhoIds) : next);
}

export function clearQuizScore(allowedWhoIds?: readonly string[]): void {
  const current = readRawStored();
  if (!current) return;
  const rest: SavedGameAnswers = current.whoIsWho ? { whoIsWho: current.whoIsWho } : {};
  writeGameAnswers(allowedWhoIds ? parseGameAnswers(rest, allowedWhoIds) : rest);
}

export function saveWhoAnswers(whoIsWho: WhoAnswers, allowedWhoIds?: readonly string[]): void {
  const current = readRawStored() ?? {};
  const next: SavedGameAnswers = { ...current, whoIsWho };
  writeGameAnswers(allowedWhoIds ? parseGameAnswers(next, allowedWhoIds) : next);
}

export function clearWhoAnswers(allowedWhoIds?: readonly string[]): void {
  const current = readRawStored();
  if (!current) return;
  const rest: SavedGameAnswers = current.quiz ? { quiz: current.quiz } : {};
  writeGameAnswers(allowedWhoIds ? parseGameAnswers(rest, allowedWhoIds) : rest);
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
