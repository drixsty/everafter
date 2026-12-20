export interface Remaining {
  readonly days: number;
  readonly hours: number;
  readonly minutes: number;
  readonly seconds: number;
  readonly started: boolean;
}

const MS_PER_DAY = 86_400_000;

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

/** Progression vers le jour J (0 → 1) sur une fenêtre de référence (365 jours par défaut). */
export const timelineProgress = (targetIso: string, now: number, spanDays = 365): number => {
  const target = Date.parse(targetIso);
  const start = target - spanDays * MS_PER_DAY;
  if (now <= start) return 0;
  if (now >= target) return 1;
  return (now - start) / (target - start);
};
