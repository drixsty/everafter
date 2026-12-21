import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { clueIds } from "./clue";
import { letterFor, matchesSecret } from "./clue-progress";
import { localizeClues, parseCluesYaml } from "./clues-schema";

const rawYaml = readFileSync("content/clues.yaml", "utf8");
const file = parseCluesYaml(rawYaml);

describe("content/clues.yaml", () => {
  it("est valide et forme le mot secret complet dans les deux langues", () => {
    const fr = localizeClues(file, "fr");
    const en = localizeClues(file, "en");

    expect(fr.secretWord).toBe("ENSEMBLE");
    expect(en.secretWord).toBe("TOGETHER");
    expect(fr.items.map((item) => item.id).sort()).toEqual([...clueIds].sort());
    expect(en.items.map((item) => item.id).sort()).toEqual([...clueIds].sort());
    expect(fr.reward.length).toBeGreaterThan(0);
    expect(en.reward.length).toBeGreaterThan(0);

    const frLetters = fr.items.map((clue) => letterFor(clue, fr.secretWord)).sort().join("");
    const enLetters = en.items.map((clue) => letterFor(clue, en.secretWord)).sort().join("");
    expect(frLetters).toBe(fr.secretWord.split("").sort().join(""));
    expect(enLetters).toBe(en.secretWord.split("").sort().join(""));
    expect(matchesSecret(fr.secretWord, fr.secretWord)).toBe(true);
    expect(matchesSecret(en.secretWord, en.secretWord)).toBe(true);
  });

  it("refuse une version différente de 1 ou une liste vide", () => {
    expect(() => parseCluesYaml(rawYaml.replace("version: 1", "version: 2"))).toThrow(/version/);
    const empty = `version: 1\nsecretWord: { fr: "", en: "" }\nreward: { fr: Ok, en: Ok }\nclues: []\n`;
    expect(() => parseCluesYaml(empty)).toThrow(/clues/);
  });

  it("refuse un id d'indice inconnu ou en double", () => {
    expect(() => parseCluesYaml(rawYaml.replace("id: credits", "id: unknown-spot"))).toThrow(/inconnu/);
    expect(() => parseCluesYaml(rawYaml.replace("id: credits", "id: home"))).toThrow(/unique/);
  });

  it("refuse un letterIndex en double ou hors limites", () => {
    expect(() => parseCluesYaml(rawYaml.replace("letterIndex: 5", "letterIndex: 0"))).toThrow(/letterIndex/);
    expect(() => parseCluesYaml(rawYaml.replace("letterIndex: 5", "letterIndex: 12"))).toThrow(/compris entre 0/);
  });

  it("refuse un mot secret dont la longueur ne correspond pas ou une récompense vide", () => {
    expect(() => parseCluesYaml(rawYaml.replace("fr: ENSEMBLE", "fr: OUI"))).toThrow(/secretWord\.fr/);
    expect(() => parseCluesYaml(rawYaml.replace("en: TOGETHER", "en: LOVE"))).toThrow(/secretWord\.en/);
    expect(() =>
      parseCluesYaml(rawYaml.replace("Le message des mariés apparaîtra ici.", "")),
    ).toThrow(/reward\.fr/);
  });
});
