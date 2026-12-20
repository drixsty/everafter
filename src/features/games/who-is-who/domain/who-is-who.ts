/**
 * Logique pure du jeu « Qui des deux ? » (Peter / Cindy / Les deux).
 */
export const whoPromptIds = [
  "firstMove",
  "cooksBest",
  "dancesBest",
  "runsLate",
  "plansTrips",
  "criesFirst",
  "spendsMost",
  "keepsCalm",
] as const;

export type WhoPromptId = (typeof whoPromptIds)[number];
export type WhoChoice = "first" | "second" | "both";
export type WhoAnswers = Partial<Record<WhoPromptId, WhoChoice>>;

export interface WhoState {
  readonly index: number;
  readonly answers: WhoAnswers;
  readonly finished: boolean;
}

export interface WhoCounts {
  readonly first: number;
  readonly second: number;
  readonly both: number;
  readonly total: number;
}

export function createWhoState(): WhoState {
  return { index: 0, answers: {}, finished: false };
}

export function answerWho(state: WhoState, promptId: WhoPromptId, choice: WhoChoice): WhoState {
  const answers: WhoAnswers = { ...state.answers, [promptId]: choice };
  const isLast = state.index >= whoPromptIds.length - 1;
  return {
    answers,
    index: isLast ? state.index : state.index + 1,
    finished: isLast,
  };
}

export function previousWho(state: WhoState): WhoState {
  if (state.index <= 0) return state;
  return { ...state, index: state.index - 1, finished: false };
}

export function countWhoChoices(answers: WhoAnswers): WhoCounts {
  let first = 0;
  let second = 0;
  let both = 0;

  for (const id of whoPromptIds) {
    const choice = answers[id];
    if (choice === "first") first += 1;
    else if (choice === "second") second += 1;
    else if (choice === "both") both += 1;
  }

  return { first, second, both, total: first + second + both };
}

export interface WhoSummaryLabels {
  readonly heading: string;
  readonly prompts: Record<WhoPromptId, string>;
  readonly choices: Record<WhoChoice, string>;
}

export function buildWhoSummary(labels: WhoSummaryLabels, answers: WhoAnswers): string {
  const lines = whoPromptIds
    .filter((id) => answers[id] !== undefined)
    .map((id) => `• ${labels.prompts[id]} → ${labels.choices[answers[id]!]}`);

  return [labels.heading, "", ...lines].join("\n");
}
