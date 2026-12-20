import type { SceneColor, SceneKey } from "../domain/scenes";

/** Classes Tailwind écrites en entier pour qu'elles soient détectées au build. */
export const sceneBg: Record<SceneColor, string> = {
  gold: "bg-gold",
  ndop: "bg-ndop",
  cobalt: "bg-cobalt",
  slate: "bg-slate-accent",
  stone: "bg-stone",
  sage: "bg-sage",
};

export const sceneText: Record<SceneColor, string> = {
  gold: "text-bronze",
  ndop: "text-ndop",
  cobalt: "text-cobalt",
  slate: "text-slate-accent",
  stone: "text-stone",
  sage: "text-sage",
};

/** Photographies de bannière (placeholders éditoriaux à remplacer par les photos du couple). */
export const sceneImage: Record<SceneKey, string | null> = {
  histoire: "/media/cards/traditions.jpg",
  programme: "/media/cards/programme.jpg",
  album: "/media/cards/voyage.jpg",
  infos: "/media/cards/infos.jpg",
  jeux: null,
  rsvp: "/media/cards/rsvp.jpg",
};
