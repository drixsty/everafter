import { describe, expect, it } from "vitest";
import {
  answerWho,
  buildWhoSummary,
  countWhoChoices,
  createWhoState,
  previousWho,
  whoPromptIds,
} from "./who-is-who";

describe("who-is-who", () => {
  it("advances on each answer and finishes after the last prompt", () => {
    let state = createWhoState();
    for (let i = 0; i < whoPromptIds.length - 1; i += 1) {
      state = answerWho(state, whoPromptIds[i], "first");
      expect(state.index).toBe(i + 1);
      expect(state.finished).toBe(false);
    }

    state = answerWho(state, whoPromptIds[whoPromptIds.length - 1], "second");
    expect(state.finished).toBe(true);
    expect(state.index).toBe(whoPromptIds.length - 1);
  });

  it("allows going back and updating a previous answer", () => {
    let state = createWhoState();
    state = answerWho(state, "firstMove", "first");
    state = previousWho(state);
    expect(state.index).toBe(0);
    state = answerWho(state, "firstMove", "both");
    expect(state.answers.firstMove).toBe("both");
  });

  it("counts answers per choice accurately", () => {
    const counts = countWhoChoices({
      firstMove: "first",
      cooksBest: "second",
      dancesBest: "both",
      runsLate: "first",
    });
    expect(counts).toEqual({ first: 2, second: 1, both: 1, total: 4 });
  });

  it("builds a readable shareable summary", () => {
    const summary = buildWhoSummary(
      {
        heading: "Pronostic Peter & Cindy",
        prompts: Object.fromEntries(whoPromptIds.map((id) => [id, id])) as Record<
          (typeof whoPromptIds)[number],
          string
        >,
        choices: { first: "Peter", second: "Cindy", both: "Les deux" },
      },
      { firstMove: "first", cooksBest: "both" },
    );
    expect(summary).toContain("Pronostic Peter & Cindy");
    expect(summary).toContain("• firstMove → Peter");
    expect(summary).toContain("• cooksBest → Les deux");
  });
});
