import { weddingDays } from "@/config/wedding";
import type { WeddingDay } from "@/features/wedding/domain/wedding-day";

/** Lit ?jour=… et retombe sur le dernier jour (celui qui a un plan de table). */
export const resolveDay = (value: string | string[] | undefined): WeddingDay => {
  const id = Number(Array.isArray(value) ? value[0] : value);
  return weddingDays.find((day) => day.id === id) ?? weddingDays[weddingDays.length - 1];
};
