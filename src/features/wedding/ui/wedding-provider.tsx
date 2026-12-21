"use client";

import { createContext, useContext, type ReactNode } from "react";
import { city, couple, rsvpDeadline, saveTheDate, studio, weddingDays, weddingStartsAt } from "@/config/wedding";
import type { LocalizedWeddingConfig } from "../domain/wedding-schema";

const defaultDayImages = {
  dot: "/media/cards/traditions.jpg",
  mairie: "/media/cards/programme.jpg",
  "eglise-soiree": "/media/cards/rsvp.jpg",
} as const;

const fallbackConfig: LocalizedWeddingConfig = {
  couple,
  city,
  timezone: "Africa/Douala",
  startsAt: weddingStartsAt,
  rsvpDeadline,
  monthBadge: "04.2027",
  saveTheDateVideo: saveTheDate.src,
  studio,
  days: weddingDays.map((day) => ({
    ...day,
    confirmed: false,
    image: defaultDayImages[day.code],
    label: "",
    title: "",
    description: "",
    venue: city,
    address: "",
    dress: "",
  })),
};

const WeddingContext = createContext<LocalizedWeddingConfig>(fallbackConfig);

/** Fournit la configuration du mariage chargée depuis `content/wedding.yaml` à tout le site. */
export function WeddingProvider({
  config,
  children,
}: {
  readonly config: LocalizedWeddingConfig;
  readonly children: ReactNode;
}) {
  return <WeddingContext.Provider value={config}>{children}</WeddingContext.Provider>;
}

/** Accès client à la configuration YAML du mariage (avec repli sur `src/config/wedding.ts`). */
export function useWedding(): LocalizedWeddingConfig {
  return useContext(WeddingContext);
}
