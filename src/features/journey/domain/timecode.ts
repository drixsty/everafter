const pad = (value: number) => String(Math.floor(value)).padStart(2, "0");

/** 125 → « 02:05 ». */
export const formatTimecode = (seconds: number): string => {
  const safe = Math.max(0, seconds);
  return `${pad(safe / 60)}:${pad(safe % 60)}`;
};

/** Position dans la scène selon le défilement (0 → 1). */
export const elapsed = (progress: number, runtime: number): number =>
  Math.round(Math.min(1, Math.max(0, progress)) * runtime);
