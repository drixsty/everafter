"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ClueId } from "../domain/clue";
import { clueCatalog } from "../domain/clue-catalog";
import { isComplete, markFound } from "../domain/clue-progress";
import type { ClueStorage } from "../ports/clue-storage";
import { localClueStorage } from "../infrastructure/local-clue-storage";

interface ClueContextValue {
  readonly found: readonly ClueId[];
  readonly total: number;
  readonly complete: boolean;
  readonly hydrated: boolean;
  readonly reveal: (id: ClueId) => void;
  readonly reset: () => void;
}

const ClueContext = createContext<ClueContextValue | null>(null);

interface ClueProviderProps {
  readonly children: ReactNode;
  readonly storage?: ClueStorage;
}

export function ClueProvider({ children, storage = localClueStorage }: ClueProviderProps) {
  const [found, setFound] = useState<readonly ClueId[]>([]);
  const [hydrated, setHydrated] = useState(false);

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
      total: clueCatalog.length,
      complete: isComplete(found, clueCatalog),
      hydrated,
      reveal,
      reset,
    }),
    [found, hydrated, reveal, reset],
  );

  return <ClueContext.Provider value={value}>{children}</ClueContext.Provider>;
}

export function useClues(): ClueContextValue {
  const context = useContext(ClueContext);
  if (!context) throw new Error("useClues doit être utilisé dans <ClueProvider>.");
  return context;
}
