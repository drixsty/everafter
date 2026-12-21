import type { ReactNode } from "react";
import { ClueProvider } from "@/features/clues/ui/clue-provider";
import { JourneyProvider } from "@/features/journey/ui/journey-provider";
import { SceneMenu } from "@/features/journey/ui/scene-menu";
import { RsvpDrawerProvider } from "@/features/rsvp/ui/rsvp-drawer";
import { Grain } from "@/features/studio/ui/grain";
import { initLocale } from "@/i18n/init-page";

/**
 * Layout global : SceneMenu se masque automatiquement sur l'accueil (/),
 * Credits vit dans <Scene>, et le tiroir RSVP partagé s'ouvre depuis n'importe quel lien /rsvp.
 */
export default async function SiteLayout({ children }: { readonly children: ReactNode }) {
  await initLocale();

  return (
    <JourneyProvider>
      <ClueProvider>
        <RsvpDrawerProvider>
          <div className="flex min-h-dvh flex-col bg-cream">
            <SceneMenu />
            <main id="content" className="flex flex-1 flex-col">
              {children}
            </main>
          </div>
          <Grain />
        </RsvpDrawerProvider>
      </ClueProvider>
    </JourneyProvider>
  );
}
