import { describe, expect, it } from "vitest";
import { countSavedWhoAnswers, hasGameAnswers, parseGameAnswers } from "./game-answers";

describe("game-answers domain", () => {
  it("accepte un score de quiz et des pronostics valides", () => {
    const parsed = parseGameAnswers({
      quiz: { score: 5, total: 7 },
      whoIsWho: { firstMove: "first", cooksBest: "second", keepsCalm: "both" },
    });
    expect(parsed).toEqual({
      quiz: { score: 5, total: 7 },
      whoIsWho: { firstMove: "first", cooksBest: "second", keepsCalm: "both" },
    });
    expect(hasGameAnswers(parsed)).toBe(true);
    expect(countSavedWhoAnswers(parsed)).toBe(3);
  });

  it("rejette les valeurs incohérentes ou vides", () => {
    expect(parseGameAnswers(null)).toBeNull();
    expect(parseGameAnswers("")).toBeNull();
    expect(parseGameAnswers("{json invalide")).toBeNull();
    expect(parseGameAnswers({ quiz: { score: 10, total: 5 } })).toBeNull();
    expect(parseGameAnswers({ whoIsWho: { fakePrompt: "first" } })).toBeNull();
    expect(parseGameAnswers({ whoIsWho: {} })).toBeNull();
    expect(hasGameAnswers(null)).toBe(false);
    expect(countSavedWhoAnswers(null)).toBe(0);
  });
});
