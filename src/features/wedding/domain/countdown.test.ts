import { describe, expect, it } from "vitest";
import { remainingUntil, timelineProgress } from "./countdown";

describe("countdown", () => {
  const target = "2027-04-15T10:00:00+01:00";
  const targetMs = Date.parse(target);

  it("découpe correctement le temps restant", () => {
    const now = targetMs - (2 * 86_400_000 + 3 * 3_600_000 + 4 * 60_000 + 5_000);
    expect(remainingUntil(target, now)).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 5,
      started: false,
    });
  });

  it("borne à zéro une fois la date atteinte", () => {
    expect(remainingUntil(target, targetMs + 60_000)).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      started: true,
    });
  });

  it("calcule la progression entre 0 et 1", () => {
    const yearMs = 365 * 86_400_000;
    expect(timelineProgress(target, targetMs - yearMs - 1000)).toBe(0);
    expect(timelineProgress(target, targetMs - yearMs / 2)).toBeCloseTo(0.5, 5);
    expect(timelineProgress(target, targetMs + 1000)).toBe(1);
  });
});
