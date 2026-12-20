/**
 * Le site est un film : chaque page est une scène, numérotée et colorée.
 * Ce registre est la seule source de vérité pour le menu, la bande de film,
 * la barre de lecture et l'enchaînement « scène suivante ».
 */
export const sceneKeys = ["programme", "voyage", "traditions", "jeux", "infos", "rsvp"] as const;
export type SceneKey = (typeof sceneKeys)[number];

export type SceneColor = "coral" | "sky" | "sun" | "bubble" | "lilac" | "leaf";
export type StickerName = "clap" | "plane" | "diamond" | "dice" | "gift" | "envelope";

export interface Scene {
  readonly key: SceneKey;
  readonly number: number;
  readonly href: `/${SceneKey}`;
  readonly color: SceneColor;
  readonly sticker: StickerName;
  /** Durée « à l'écran », pour le timecode de la barre de lecture (secondes). */
  readonly runtime: number;
}

export const scenes: readonly Scene[] = [
  { key: "programme", number: 1, href: "/programme", color: "coral", sticker: "clap", runtime: 150 },
  { key: "voyage", number: 2, href: "/voyage", color: "sky", sticker: "plane", runtime: 180 },
  { key: "traditions", number: 3, href: "/traditions", color: "sun", sticker: "diamond", runtime: 160 },
  { key: "jeux", number: 4, href: "/jeux", color: "bubble", sticker: "dice", runtime: 240 },
  { key: "infos", number: 5, href: "/infos", color: "lilac", sticker: "gift", runtime: 90 },
  { key: "rsvp", number: 6, href: "/rsvp", color: "leaf", sticker: "envelope", runtime: 120 },
];

export const sceneOf = (key: SceneKey): Scene => {
  const scene = scenes.find((item) => item.key === key);
  if (!scene) throw new Error(`Scène inconnue : ${key}`);
  return scene;
};

/** Nom partagé entre la carte d'accueil et l'en-tête de scène (morph). */
export const morphName = (key: SceneKey): string => `scene-card-${key}`;
