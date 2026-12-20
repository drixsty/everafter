export type WeddingDayCode = "dot" | "mairie" | "eglise-soiree";

export interface WeddingDay {
  readonly id: 1 | 2 | 3;
  readonly code: WeddingDayCode;
  /** ISO 8601 avec fuseau. */
  readonly startsAt: string;
  /** Places attribuées (plan de table) pour ce jour. */
  readonly hasSeating: boolean;
}

export const isWeddingDayId = (value: number): value is WeddingDay["id"] =>
  value === 1 || value === 2 || value === 3;
