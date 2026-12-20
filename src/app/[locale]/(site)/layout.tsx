import type { ReactNode } from "react";
import { ClueProvider } from "@/features/clues/ui/clue-provider";
import { JourneyProvider } from "@/features/journey/ui/journey-provider";
import { SceneMenu } from "@/features/journey/ui/scene-menu";
import { Grain } from "@/features/studio/ui/grain";
import { initLocale } from "@/i18n/init-page";

/**
 * Layout global : SceneMenu se masque automatiquement sur l'accueil (/),
 * et Credits vit dans <Scene> afin que l'accueil reste plein écran sans scroll.
 */
export default async function SiteLayout({ children }: { readonly children: ReactNode }) {
  await initLocale();

  return (
    <JourneyProvider>
      <ClueProvider>
        <div className="flex min-h-dvh flex-col bg-cream">
          <SceneMenu />
          <main id="content" className="flex flex-1 flex-col">
            {children}
          </main>
        </div>
        <Grain />
      </ClueProvider>
    </JourneyProvider>
  );
}
