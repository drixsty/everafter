import type { ReactNode } from "react";
import { ClueProvider } from "@/features/clues/ui/clue-provider";
import { JourneyProvider } from "@/features/journey/ui/journey-provider";
import { SceneMenu } from "@/features/journey/ui/scene-menu";
import { Credits } from "@/features/studio/ui/credits";
import { Grain } from "@/features/studio/ui/grain";
import { initLocale } from "@/i18n/init-page";

/** Layout du film : le menu partagé reste en place, seules les scènes entrent et sortent. */
export default async function SiteLayout({ children }: { readonly children: ReactNode }) {
  await initLocale();

  return (
    <JourneyProvider>
      <ClueProvider>
        <div className="grid-paper flex min-h-dvh flex-col">
          <SceneMenu />
          <main id="content" className="flex-1">
            {children}
          </main>
          <Credits />
        </div>
        <Grain />
      </ClueProvider>
    </JourneyProvider>
  );
}
