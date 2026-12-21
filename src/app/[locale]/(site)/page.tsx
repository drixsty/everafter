import { ViewTransition } from "react";
import { FolderDeck } from "@/features/home/ui/folder-deck";
import { initLocale } from "@/i18n/init-page";

const homeTransition = {
  "scene-forward": "home-exit",
  "scene-back": "home-enter",
  default: "none",
} as const;

/**
 * Page d'accueil : le dossier est seul au centre.
 * Son ouverture révèle les prénoms, le compte à rebours et les 4 cartes photo.
 */
export default async function HomePage() {
  await initLocale();

  return (
    <ViewTransition enter={homeTransition} exit={homeTransition} default="none">
      <section className="relative flex h-dvh w-full items-center justify-center overflow-hidden bg-midnight">
        <FolderDeck />
      </section>
    </ViewTransition>
  );
}
