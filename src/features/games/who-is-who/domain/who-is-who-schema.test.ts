import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { answerWho, buildWhoSummary, countWhoChoices, createWhoState } from "./who-is-who";
import { localizeWhoIsWho, parseWhoIsWhoYaml } from "./who-is-who-schema";

const rawYaml = readFileSync("content/who-is-who.yaml", "utf8");
const file = parseWhoIsWhoYaml(rawYaml);

describe("content/who-is-who.yaml", () => {
  it("est valide et complet dans les deux langues", () => {
    const fr = localizeWhoIsWho(file, "fr");
    const en = localizeWhoIsWho(file, "en");
    expect(fr.length).toBe(8);
    expect(en).toHaveLength(fr.length);
    expect(new Set(fr.map((q) => q.id)).size).toBe(fr.length);
    expect(fr.every((q) => q.prompt.length > 0)).toBe(true);
    expect(en.every((q) => q.prompt.length > 0)).toBe(true);
  });

  it("accepte des identifiants personnalisés et gère shuffle par défaut à false", () => {
    const custom = `version: 1\nquestions:\n  - id: morning-person\n    fr: { prompt: Qui se lève tôt ? }\n    en: { prompt: Who wakes up early? }\n  - id: firstKiss\n    fr: { prompt: Qui a embrassé en premier ? }\n    en: { prompt: Who kissed first? }\n  - id: chef-2027\n    fr: { prompt: Qui cuisine le dîner ? }\n    en: { prompt: Who cooks dinner? }\n`;
    const parsed = parseWhoIsWhoYaml(custom);
    expect(parsed.shuffle).toBe(false);
    expect(localizeWhoIsWho(parsed, "fr").map((item) => item.id)).toEqual([
      "morning-person",
      "firstKiss",
      "chef-2027",
    ]);

    const shuffled = parseWhoIsWhoYaml(custom.replace("version: 1", "version: 1\nshuffle: true"));
    expect(shuffled.shuffle).toBe(true);
  });

  it("fonctionne de bout en bout avec les fonctions domaine sur une liste personnalisée", () => {
    const ids = ["morning-person", "firstKiss", "chef-2027"];
    let state = createWhoState();
    state = answerWho(state, ids[0], "first", ids.length);
    state = answerWho(state, ids[1], "both", ids.length);
    expect(state.finished).toBe(false);
    state = answerWho(state, ids[2], "second", ids.length);
    expect(state.finished).toBe(true);
    expect(countWhoChoices(state.answers, ids)).toEqual({ first: 1, second: 1, both: 1, total: 3 });

    const summary = buildWhoSummary(
      {
        heading: "Pronostic Maya & Leo",
        prompts: { "morning-person": "Tôt ?", firstKiss: "Bisou ?", "chef-2027": "Chef ?" },
        choices: { first: "Maya", second: "Leo", both: "Les deux" },
      },
      state.answers,
      ids,
    );
    expect(summary).toContain("• Tôt ? → Maya");
    expect(summary).toContain("• Bisou ? → Les deux");
    expect(summary).toContain("• Chef ? → Leo");
  });

  it("refuse les fichiers invalides (version, vide, id invalide, doublon, texte vide)", () => {
    expect(() => parseWhoIsWhoYaml(rawYaml.replace("version: 1", "version: 3"))).toThrow(/version/);
    expect(() => parseWhoIsWhoYaml("version: 1\nquestions: []\n")).toThrow(/questions/);

    const badId = `version: 1\nquestions:\n  - id: bad_id!\n    fr: { prompt: A }\n    en: { prompt: B }\n`;
    expect(() => parseWhoIsWhoYaml(badId)).toThrow(/id/);

    const block = `  - id: dup\n    fr: { prompt: Question }\n    en: { prompt: Question }\n`;
    expect(() => parseWhoIsWhoYaml(`version: 1\nquestions:\n${block}${block}`)).toThrow(/unique/);

    const emptyPrompt = `version: 1\nquestions:\n  - id: q1\n    fr: { prompt: Bonjour }\n    en: { prompt: "   " }\n`;
    expect(() => parseWhoIsWhoYaml(emptyPrompt)).toThrow(/content\/who-is-who\.yaml est invalide/);
  });
});
