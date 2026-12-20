import type { SceneColor } from "../domain/scenes";

/** Classes Tailwind écrites en entier pour qu'elles soient détectées au build. */
export const sceneBg: Record<SceneColor, string> = {
  coral: "bg-coral",
  sky: "bg-sky",
  sun: "bg-sun",
  bubble: "bg-bubble",
  lilac: "bg-lilac",
  leaf: "bg-leaf",
};

export const sceneText: Record<SceneColor, string> = {
  coral: "text-coral",
  sky: "text-sky",
  sun: "text-sun",
  bubble: "text-bubble",
  lilac: "text-lilac",
  leaf: "text-leaf",
};
