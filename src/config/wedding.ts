/**
 * Données du mariage, issues de la proposition client.
 * Les valeurs marquées TODO arrivent avec l'envoi 1 du client.
 */
import type { WeddingDay } from "@/features/wedding/domain/wedding-day";

export const couple = {
  // TODO(envoi 1) : prénoms et initiales définitifs
  first: "Prénom",
  second: "Prénom",
  initials: "A·B",
} as const;

export const city = "Douala";

/** Début du jour 1, heure de Douala (WAT, UTC+1). TODO(envoi 1) : date exacte. */
export const weddingStartsAt = "2027-04-15T10:00:00+01:00";

export const rsvpDeadline = "2027-03-15";

export const weddingDays: readonly WeddingDay[] = [
  { id: 1, code: "dot", startsAt: "2027-04-15T10:00:00+01:00", hasSeating: false },
  { id: 2, code: "mairie", startsAt: "2027-04-16T11:00:00+01:00", hasSeating: false },
  { id: 3, code: "eglise-soiree", startsAt: "2027-04-17T14:00:00+01:00", hasSeating: true },
] as const;
