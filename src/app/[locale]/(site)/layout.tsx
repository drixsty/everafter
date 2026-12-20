import type { ReactNode } from "react";
import { ClueProvider } from "@/features/clues/ui/clue-provider";
import { Credits } from "@/features/studio/ui/credits";
import { Grain } from "@/features/studio/ui/grain";
import { initLocale } from "@/i18n/init-page";
import { SiteHeader } from "@/shared/layout/site-header";

interface SiteLayoutProps {
  readonly children: ReactNode;
}

export default async function SiteLayout({ children }: SiteLayoutProps) {
  await initLocale();

  return (
    <ClueProvider>
      <SiteHeader />
      <main id="content" className="flex-1">
        {children}
      </main>
      <Credits />
      <Grain />
    </ClueProvider>
  );
}
