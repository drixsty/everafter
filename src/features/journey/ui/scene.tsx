import { ViewTransition, type ReactNode } from "react";
import { Container } from "@/shared/ui/container";
import type { SceneKey } from "../domain/scenes";
import { NextScene } from "./next-scene";
import { PlayerBar } from "./player-bar";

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
 * Gabarit de toutes les pages enfants : ouverture, plans, scène suivante, barre de lecture.
 * La transition est posée ici (et non dans le layout) : seule une page entre et sort.
 */
export function Scene({ sceneKey, hero, children }: SceneProps) {
  return (
    <ViewTransition enter={direction} exit={direction} default="none">
      <Container className="flex flex-col gap-8 pb-32 pt-8 sm:gap-10">
        {hero}
        {children}
        <NextScene current={sceneKey} />
      </Container>
      <PlayerBar sceneKey={sceneKey} />
    </ViewTransition>
  );
}
