"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { weddingDays } from "@/config/wedding";
import { Button } from "@/shared/ui/button";
import { MonoLabel } from "@/shared/ui/mono-label";
import { createPassChecker } from "../application/pass-checker";
import type { ScanResult } from "../domain/scan";
import { localOfflineStore } from "../infrastructure/local-offline-store";
import { serverActionRoster, serverActionVerifier } from "../infrastructure/server-action-gateway";
import { CameraScanner } from "./camera-scanner";
import { ManualEntry } from "./manual-entry";
import { ScanResultCard } from "./scan-result-card";
import { useOnline } from "./use-online";

/** Écran de l'agent : jour, caméra, saisie manuelle, liste hors ligne, synchronisation. */
export function ScannerPanel() {
  const t = useTranslations("scan");
  const tDays = useTranslations("admin.days");
  const online = useOnline();
  const [dayId, setDayId] = useState<number>(weddingDays[0].id);
  const [camera, setCamera] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [rosterSize, setRosterSize] = useState(0);
  const [pending, setPending] = useState(0);

  const checker = useMemo(
    () =>
      createPassChecker({
        verifier: serverActionVerifier,
        roster: serverActionRoster,
        store: localOfflineStore,
        isOnline: () => navigator.onLine,
      }),
    [],
  );

  useEffect(() => {
    // Lecture du stockage local, disponible uniquement côté navigateur.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRosterSize(checker.rosterSize(dayId));
    setPending(checker.pendingCount());
  }, [checker, dayId]);

  useEffect(() => {
    if (online && checker.pendingCount() > 0) void checker.syncPending().then(setPending);
  }, [online, checker]);

  const handleScan = useCallback(
    async (text: string) => {
      setCamera(false);
      setResult(await checker.check(text, dayId));
      setPending(checker.pendingCount());
    },
    [checker, dayId],
  );

  const loadRoster = async () => setRosterSize(await checker.loadRoster(dayId));

  const scanNext = () => {
    setResult(null);
    setCamera(true);
  };

  if (result) return <ScanResultCard result={result} onNext={scanNext} />;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <label className="flex flex-col gap-2">
          <span className="label-mono text-ink">{t("day")}</span>
          <select
            value={dayId}
            onChange={(event) => setDayId(Number(event.target.value))}
            className="min-h-11 border border-line bg-white px-3"
          >
            {weddingDays.map((day) => (
              <option key={day.id} value={day.id}>
                {tDays(day.code)}
              </option>
            ))}
          </select>
        </label>
        <MonoLabel className={online ? "text-ndop" : "text-terre"}>{online ? t("online") : t("offline")}</MonoLabel>
      </div>

      <div className="flex flex-col gap-3">
        <CameraScanner active={camera} onDetect={handleScan} />
        <Button variant={camera ? "ghost" : "ndop"} onClick={() => setCamera((value) => !value)} className="self-start">
          {camera ? t("stop") : t("start")}
        </Button>
      </div>

      <ManualEntry onSubmit={handleScan} />

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <MonoLabel>{t("rosterLoaded", { count: rosterSize })}</MonoLabel>
        {pending > 0 ? <MonoLabel className="text-terre">{t("pending", { count: pending })}</MonoLabel> : null}
        <Button variant="ghost" onClick={loadRoster} disabled={!online} className="self-start">
          {t("loadRoster")}
        </Button>
      </div>
    </div>
  );
}
