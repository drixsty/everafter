import { describe, expect, it } from "vitest";
import { createDeck, createMemoryState, isWon, memoryReducer, motifs, pairsFound, type MemoryState } from "./memory";

const deck = createDeck(() => 0.5);
const pairOf = (state: MemoryState, key: number) => {
  const motif = state.deck.find((card) => card.key === key)?.motif;
  return state.deck.find((card) => card.motif === motif && card.key !== key)!.key;
};

describe("memory", () => {
  it("contient deux cartes par motif", () => {
    expect(deck).toHaveLength(motifs.length * 2);
    motifs.forEach((motif) => expect(deck.filter((card) => card.motif === motif)).toHaveLength(2));
  });

  it("valide une paire et compte un coup", () => {
    let state = createMemoryState(deck);
    state = memoryReducer(state, { type: "flip", key: 0 });
    state = memoryReducer(state, { type: "flip", key: pairOf(state, 0) });
    state = memoryReducer(state, { type: "settle" });
    expect(pairsFound(state)).toBe(1);
    expect(state.moves).toBe(1);
  });

  it("retourne au plus deux cartes à la fois", () => {
    let state = createMemoryState(deck);
    [0, 1, 2].forEach((key) => (state = memoryReducer(state, { type: "flip", key })));
    expect(state.flipped).toHaveLength(2);
  });

  it("est gagné quand toutes les paires sont trouvées", () => {
    let state = createMemoryState(deck);
    for (const card of deck) {
      if (state.deck.find((item) => item.key === card.key)?.matched) continue;
      state = memoryReducer(state, { type: "flip", key: card.key });
      state = memoryReducer(state, { type: "flip", key: pairOf(state, card.key) });
      state = memoryReducer(state, { type: "settle" });
    }
    expect(isWon(state)).toBe(true);
    expect(state.moves).toBe(motifs.length);
  });
});
