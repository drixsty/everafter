export interface Remaining {
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly started: boolean;
}

/** Temps restant avant une date, découpé en unités. Pur et testable. */
export const remainingUntil = (targetIso: string, now: number): Remaining => {
  const diff = Math.max(0, Date.parse(targetIso) - now);
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
    started: diff === 0,
  };
};
