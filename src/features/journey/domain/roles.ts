import type { SceneKey } from "./scenes";

/**
 * Les 5 cartes interactives de l'accueil ouvrent chacune un chapitre unique
 * et fixent l'ordre des chapitres suivants.
 */
export const roleIds = ["story", "schedule", "album", "infos", "rsvp"] as const;
export type RoleId = (typeof roleIds)[number];

export interface Role {
  readonly id: RoleId;
  /** Chapitres dans l'ordre du parcours ; le premier est la destination de la carte. */
  readonly path: readonly SceneKey[];
}

export const roles: readonly Role[] = [
  { id: "story", path: ["histoire", "programme", "album", "infos", "jeux", "rsvp"] },
  { id: "schedule", path: ["programme", "infos", "rsvp", "histoire", "album", "jeux"] },
  { id: "album", path: ["album", "histoire", "programme", "jeux", "infos", "rsvp"] },
  { id: "infos", path: ["infos", "programme", "rsvp", "histoire", "album", "jeux"] },
  { id: "rsvp", path: ["rsvp", "programme", "infos", "histoire", "album", "jeux"] },
];

export const defaultPath: readonly SceneKey[] = ["histoire", "programme", "album", "infos", "jeux", "rsvp"];

export const isRoleId = (value: unknown): value is RoleId =>
  typeof value === "string" && (roleIds as readonly string[]).includes(value);

export const roleOf = (id: RoleId): Role => roles.find((role) => role.id === id) ?? roles[0];

/** Chapitre suivant dans le parcours de l'invité, ou null en fin de visite. */
export const nextScene = (current: SceneKey, role: RoleId | null): SceneKey | null => {
  const path = role ? roleOf(role).path : defaultPath;
  const index = path.indexOf(current);
  return index >= 0 && index < path.length - 1 ? path[index + 1] : null;
};
