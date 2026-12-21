/**
 * Architecture du site : 5 chapitres essentiels et équilibrés.
 * Voyage et Traditions sont regroupés dans Infos ; RSVP s'ouvre en sidebar partagée.
 */
export const sceneKeys = ["histoire", "programme", "album", "infos", "jeux"] as const;
export type SceneKey = (typeof sceneKeys)[number];

export type SceneColor = "gold" | "ndop" | "cobalt" | "slate" | "stone" | "sage";
export type StickerName = "diamond" | "clap" | "plane" | "gift" | "dice" | "envelope";

export interface Scene {
  readonly key: SceneKey;
  readonly number: number;
  readonly href: `/${SceneKey}`;
  readonly color: SceneColor;
  readonly sticker: StickerName;
  /** Durée de lecture estimée, pour le timecode de la barre de lecture (secondes). */
  readonly runtime: number;
}

export const scenes: readonly Scene[] = [
  { key: "histoire", number: 1, href: "/histoire", color: "gold", sticker: "diamond", runtime: 180 },
  { key: "programme", number: 2, href: "/programme", color: "ndop", sticker: "clap", runtime: 150 },
  { key: "album", number: 3, href: "/album", color: "cobalt", sticker: "plane", runtime: 120 },
  { key: "infos", number: 4, href: "/infos", color: "slate", sticker: "gift", runtime: 210 },
  { key: "jeux", number: 5, href: "/jeux", color: "stone", sticker: "dice", runtime: 240 },
];

export const sceneOf = (key: SceneKey): Scene => {
  const scene = scenes.find((item) => item.key === key);
  if (!scene) throw new Error(`Scène inconnue : ${key}`);
  return scene;
};

/** Nom partagé entre la carte d'accueil et l'en-tête de chapitre (morph). */
export const morphName = (key: SceneKey): string => `scene-card-${key}`;
