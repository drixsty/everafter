import { ViewTransition, type ReactNode } from "react";
import { Credits } from "@/features/studio/ui/credits";
import { Container } from "@/shared/ui/container";
import type { SceneKey } from "../domain/scenes";
import { NextScene } from "./next-scene";

interface SceneProps {
  readonly sceneKey: SceneKey;
  readonly hero: ReactNode;
  readonly children: ReactNode;
}

const direction = {
  "scene-forward": "scene-forward",
  "scene-back": "scene-back",
  default: "none",
} as const;

/**
 * Gabarit unifié pleine largeur, compact et sans colonne latérale :
 * en-tête centré → espace interactif → suite du parcours → générique.
 */
export function Scene({ sceneKey, hero, children }: SceneProps) {
  return (
    <ViewTransition enter={direction} exit={direction} default="none">
      <div className="flex flex-1 flex-col bg-cream">
        <Container className="flex max-w-5xl flex-1 flex-col gap-6 pb-4 pt-[68px] sm:gap-7 sm:pt-14">
          {hero}
          {children}
          <NextScene current={sceneKey} />
        </Container>
        <Credits />
      </div>
    </ViewTransition>
  );
}
