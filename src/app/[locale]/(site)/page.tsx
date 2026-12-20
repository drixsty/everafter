import { ViewTransition } from "react";
import { FolderDeck } from "@/features/home/ui/folder-deck";
import { initLocale } from "@/i18n/init-page";

const direction = { "scene-forward": "scene-forward", "scene-back": "scene-back", default: "none" } as const;

/**
 * Page d'accueil : le dossier est seul au centre.
 * Son ouverture révèle la première page (prénoms, compte à rebours et 5 cartes photo).
 */
export default async function HomePage() {
  await initLocale();

  return (
    <ViewTransition enter={direction} exit={direction} default="none">
      <section className="linen-surface relative flex h-dvh w-full items-center justify-center overflow-hidden px-4 sm:px-8">
        <FolderDeck />
      </section>
    </ViewTransition>
  );
}
