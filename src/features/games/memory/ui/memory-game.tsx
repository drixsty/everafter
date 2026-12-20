"use client";

import { useEffect, useReducer } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/ui/button";
import { MonoLabel } from "@/shared/ui/mono-label";
import { createDeck, createMemoryState, isWon, memoryReducer, motifs, pairsFound } from "../domain/memory";
import { MemoryTile } from "./memory-tile";

/** Paquet initial fixe (rendu serveur stable), mélangé dès le montage. */
const seededDeck = createDeck(() => 0.5);
const SETTLE_DELAY_MS = 700;

export function MemoryGame() {
  const t = useTranslations("games.memory");
  const [state, dispatch] = useReducer(memoryReducer, seededDeck, createMemoryState);

  useEffect(() => {
    dispatch({ type: "restart", deck: createDeck() });
  }, []);

  useEffect(() => {
    if (state.flipped.length < 2) return;
    const timer = window.setTimeout(() => dispatch({ type: "settle" }), SETTLE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [state.flipped]);

  const won = isWon(state);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-6">
        <MonoLabel>{t("moves", { count: state.moves })}</MonoLabel>
        <MonoLabel>{t("pairs", { found: pairsFound(state), total: motifs.length })}</MonoLabel>
      </div>
      <div className="grid max-w-md grid-cols-4 gap-2">
        {state.deck.map((card, index) => (
          <MemoryTile
            key={card.key}
            card={card}
            faceUp={state.flipped.includes(card.key)}
            label={
              card.matched || state.flipped.includes(card.key)
                ? t(`motifs.${card.motif}`)
                : t("card", { index: index + 1 })
            }
            onFlip={(key) => dispatch({ type: "flip", key })}
          />
        ))}
      </div>
      {won ? <p className="font-display text-3xl font-bold uppercase animate-rise">{t("won", { count: state.moves })}</p> : null}
      <Button variant="ghost" className="self-start" onClick={() => dispatch({ type: "restart", deck: createDeck() })}>
        {t("restart")}
      </Button>
    </div>
  );
}
