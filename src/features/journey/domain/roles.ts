import type { SceneKey } from "./scenes";

/**
 * Chaque invité choisit une carte à l'accueil. Elle fixe son « montage » :
 * l'ordre dans lequel les scènes lui sont proposées.
 */
export const roleIds = ["loin", "famille", "douala", "joueur", "presse"] as const;
export type RoleId = (typeof roleIds)[number];

export interface Role {
  readonly id: RoleId;
  /** Scènes dans l'ordre du parcours ; la première est la destination de la carte. */
  readonly path: readonly SceneKey[];
}

export const roles: readonly Role[] = [
  { id: "loin", path: ["voyage", "programme", "rsvp", "traditions", "jeux", "infos"] },
  { id: "famille", path: ["traditions", "programme", "rsvp", "jeux", "infos", "voyage"] },
  { id: "douala", path: ["programme", "rsvp", "infos", "traditions", "jeux", "voyage"] },
  { id: "joueur", path: ["jeux", "traditions", "programme", "rsvp", "infos", "voyage"] },
  { id: "presse", path: ["rsvp", "programme", "infos", "voyage", "traditions", "jeux"] },
];

export const defaultPath: readonly SceneKey[] = ["programme", "voyage", "traditions", "jeux", "infos", "rsvp"];

export const isRoleId = (value: unknown): value is RoleId =>
  typeof value === "string" && (roleIds as readonly string[]).includes(value);

export const roleOf = (id: RoleId): Role => roles.find((role) => role.id === id) ?? roles[0];

/** Scène qui suit la scène courante dans le parcours de l'invité, ou null en fin de film. */
export const nextScene = (current: SceneKey, role: RoleId | null): SceneKey | null => {
  const path = role ? roleOf(role).path : defaultPath;
  const index = path.indexOf(current);
  return index >= 0 && index < path.length - 1 ? path[index + 1] : null;
};
