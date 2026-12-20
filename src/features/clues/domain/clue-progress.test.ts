import { describe, expect, it } from "vitest";
import type { ClueId } from "./clue";
import { clueCatalog } from "./clue-catalog";
import { isComplete, letterFor, markFound, matchesSecret } from "./clue-progress";

describe("chasse aux indices", () => {
  it("n'ajoute pas deux fois le même indice", () => {
    expect(markFound(markFound([], "home"), "home")).toEqual(["home"]);
  });

  it("est complète quand les huit indices sont trouvés", () => {
    const all = clueCatalog.reduce<readonly ClueId[]>((found, clue) => markFound(found, clue.id), []);
    expect(isComplete(all, clueCatalog)).toBe(true);
    expect(isComplete(["home"], clueCatalog)).toBe(false);
  });

  it("donne une lettre du mot secret dans les deux langues", () => {
    const letters = (word: string) => clueCatalog.map((clue) => letterFor(clue, word)).sort().join("");
    expect(letters("ENSEMBLE")).toBe("ENSEMBLE".split("").sort().join(""));
    expect(letters("TOGETHER")).toBe("TOGETHER".split("").sort().join(""));
  });

  it("chaque lettre du mot est utilisée une seule fois", () => {
    const indexes = clueCatalog.map((clue) => clue.letterIndex).sort();
    expect(indexes).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it("accepte le mot sans tenir compte des accents, espaces ou casse", () => {
    expect(matchesSecret(" ensemble ", "ENSEMBLE")).toBe(true);
    expect(matchesSecret("ensemblé", "ENSEMBLE")).toBe(true);
    expect(matchesSecret("ENSEMBEL", "ENSEMBLE")).toBe(false);
  });
});
