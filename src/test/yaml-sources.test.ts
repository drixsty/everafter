import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ cacheLife: () => {} }));

import { yamlCluesSource } from "@/features/clues/infrastructure/yaml-clues-source";
import { yamlQuizSource } from "@/features/games/quiz/infrastructure/yaml-quiz-source";
import { yamlWhoIsWhoSource } from "@/features/games/who-is-who/infrastructure/yaml-who-is-who-source";
import { yamlWeddingSource } from "@/features/wedding/infrastructure/yaml-wedding-source";

describe("Chargeurs YAML serveur", () => {
  it("charge les 4 fichiers content/*.yaml en français et en anglais", async () => {
    const [weddingFr, weddingEn, quizFr, quizEn, whoFr, whoEn, cluesFr, cluesEn] = await Promise.all([
      yamlWeddingSource.load("fr"),
      yamlWeddingSource.load("en"),
      yamlQuizSource.load("fr"),
      yamlQuizSource.load("en"),
      yamlWhoIsWhoSource.load("fr"),
      yamlWhoIsWhoSource.load("en"),
      yamlCluesSource.load("fr"),
      yamlCluesSource.load("en"),
    ]);

    expect(weddingFr.couple.first).toBe("Peter");
    expect(weddingEn.couple.second).toBe("Cindy");
    expect(weddingFr.studio.url).toBe("https://www.lonside.com");

    expect(quizFr.questions.length).toBeGreaterThan(0);
    expect(quizEn.questions).toHaveLength(quizFr.questions.length);

    expect(whoFr.questions).toHaveLength(8);
    expect(whoEn.questions).toHaveLength(8);

    expect(cluesFr.secretWord).toBe("ENSEMBLE");
    expect(cluesEn.secretWord).toBe("TOGETHER");
    expect(cluesFr.items).toHaveLength(8);
    expect(cluesEn.items).toHaveLength(8);
  });
});
