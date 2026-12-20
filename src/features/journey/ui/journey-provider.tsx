"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { RoleId } from "../domain/roles";
import { localRoleStorage } from "../infrastructure/local-role-storage";
import type { RoleStorage } from "../ports/role-storage";

interface JourneyContextValue {
  readonly role: RoleId | null;
  readonly choose: (role: RoleId) => void;
}

const JourneyContext = createContext<JourneyContextValue | null>(null);

interface JourneyProviderProps {
  readonly children: ReactNode;
  readonly storage?: RoleStorage;
}

/** Garde le profil choisi à l'accueil, qui décide de l'ordre des scènes. */
export function JourneyProvider({ children, storage = localRoleStorage }: JourneyProviderProps) {
  const [role, setRole] = useState<RoleId | null>(null);

  useEffect(() => {
    // Le stockage n'existe que dans le navigateur.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRole(storage.load());
  }, [storage]);

  const choose = useCallback(
    (next: RoleId) => {
      storage.save(next);
      setRole(next);
    },
    [storage],
  );

  const value = useMemo(() => ({ role, choose }), [role, choose]);
  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>;
}

export function useJourney(): JourneyContextValue {
  const context = useContext(JourneyContext);
  if (!context) throw new Error("useJourney doit être utilisé dans <JourneyProvider>.");
  return context;
}
