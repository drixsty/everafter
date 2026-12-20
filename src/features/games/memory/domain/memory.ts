import { shuffle } from "@/shared/lib/shuffle";

export const motifs = ["losange", "chevron", "croix", "damier", "soleil", "spirale"] as const;
export type Motif = (typeof motifs)[number];

export interface MemoryCard {
  readonly key: number;
  readonly motif: Motif;
  readonly matched: boolean;
}

export interface MemoryState {
  readonly deck: readonly MemoryCard[];
  readonly flipped: readonly number[];
  readonly moves: number;
}

export type MemoryAction =
  | { readonly type: "flip"; readonly key: number }
  | { readonly type: "settle" }
  | { readonly type: "restart"; readonly deck: readonly MemoryCard[] };

export const createDeck = (random?: () => number): MemoryCard[] =>
  shuffle([...motifs, ...motifs], random).map((motif, key) => ({ key, motif, matched: false }));

export const createMemoryState = (deck: readonly MemoryCard[]): MemoryState => ({ deck, flipped: [], moves: 0 });

export const memoryReducer = (state: MemoryState, action: MemoryAction): MemoryState => {
  switch (action.type) {
    case "restart":
      return createMemoryState(action.deck);
    case "flip": {
      const card = state.deck.find((item) => item.key === action.key);
      if (!card || card.matched || state.flipped.length >= 2 || state.flipped.includes(action.key)) return state;
      const flipped = [...state.flipped, action.key];
      return { ...state, flipped, moves: flipped.length === 2 ? state.moves + 1 : state.moves };
    }
    case "settle": {
      if (state.flipped.length < 2) return state;
      const [a, b] = state.flipped.map((key) => state.deck.find((item) => item.key === key));
      const isPair = a !== undefined && b !== undefined && a.motif === b.motif;
      const deck = isPair
        ? state.deck.map((item) => (state.flipped.includes(item.key) ? { ...item, matched: true } : item))
        : state.deck;
      return { ...state, deck, flipped: [] };
    }
  }
};

export const pairsFound = (state: MemoryState): number => state.deck.filter((card) => card.matched).length / 2;

export const isWon = (state: MemoryState): boolean => state.deck.every((card) => card.matched);
