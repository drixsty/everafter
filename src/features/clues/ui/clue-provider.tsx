"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Clue, ClueId } from "../domain/clue";
import { clueCatalog } from "../domain/clue-catalog";
import { isComplete, markFound } from "../domain/clue-progress";
import type { LocalizedClue, LocalizedCluesConfig } from "../domain/clues-schema";
import type { ClueStorage } from "../ports/clue-storage";
import { localClueStorage } from "../infrastructure/local-clue-storage";

interface ClueContextValue {
  readonly found: readonly ClueId[];
  readonly catalog: readonly Clue[];
  readonly secretWord: string | null;
  readonly reward: string | null;
  readonly items: readonly LocalizedClue[] | null;
  readonly total: number;
  readonly complete: boolean;
  readonly hydrated: boolean;
  readonly reveal: (id: ClueId) => void;
  readonly reset: () => void;
}

const ClueContext = createContext<ClueContextValue | null>(null);

interface ClueProviderProps {
  readonly children: ReactNode;
  readonly config?: LocalizedCluesConfig;
  readonly storage?: ClueStorage;
}

export function ClueProvider({ children, config, storage = localClueStorage }: ClueProviderProps) {
  const [found, setFound] = useState<readonly ClueId[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const catalog: readonly Clue[] = useMemo(
    () => (config ? config.items.map(({ id, letterIndex }) => ({ id, letterIndex })) : clueCatalog),
    [config],
  );

  useEffect(() => {
    // Lecture différée : le stockage n'existe que côté navigateur.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFound(storage.load());
    setHydrated(true);
  }, [storage]);

  const reveal = useCallback(
    (id: ClueId) =>
      setFound((current) => {
        const next = markFound(current, id);
        storage.save(next);
        return next;
      }),
    [storage],
  );

  const reset = useCallback(() => {
    storage.clear();
    setFound([]);
  }, [storage]);

  const value = useMemo<ClueContextValue>(
    () => ({
      found,
      catalog,
      secretWord: config?.secretWord ?? null,
      reward: config?.reward ?? null,
      items: config?.items ?? null,
      total: catalog.length,
      complete: isComplete(found, catalog),
      hydrated,
      reveal,
      reset,
    }),
    [found, catalog, config, hydrated, reveal, reset],
  );

  return <ClueContext.Provider value={value}>{children}</ClueContext.Provider>;
}

export function useClues(): ClueContextValue {
  const context = useContext(ClueContext);
  if (!context) throw new Error("useClues doit être utilisé dans <ClueProvider>.");
  return context;
}
