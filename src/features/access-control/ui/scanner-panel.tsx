"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useWedding } from "@/features/wedding/ui/wedding-provider";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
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
  const tDays = useTranslations("wedding.days");
  const { days: weddingDays } = useWedding();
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
    <div className="soft-shadow flex flex-col gap-6 rounded-[24px] bg-paper p-5 ring-1 ring-ink/8 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="flex flex-1 flex-col gap-1.5 sm:max-w-xs">
          <span className="text-xs font-semibold text-ink">{t("day")}</span>
          <select
            value={dayId}
            onChange={(event) => setDayId(Number(event.target.value))}
            className="min-h-11 rounded-2xl border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors hover:border-ink/25 focus:border-cobalt focus:ring-2 focus:ring-cobalt/12"
          >
            {weddingDays.map((day) => (
              <option key={day.id} value={day.id}>
                {day.label || tDays(day.code)}
              </option>
            ))}
          </select>
        </label>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em]",
            online ? "bg-sage/12 text-sage" : "bg-terre/10 text-terre",
          )}
        >
          <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", online ? "bg-sage" : "bg-terre")} />
          {online ? t("online") : t("offline")}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <CameraScanner active={camera} onDetect={handleScan} />
        <Button variant={camera ? "ghost" : "ink"} onClick={() => setCamera((value) => !value)} className="min-h-11 self-start">
          {camera ? t("stop") : t("start")}
        </Button>
      </div>

      <div className="border-t border-line pt-5">
        <ManualEntry onSubmit={handleScan} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-[11px] text-zinc">{t("rosterLoaded", { count: rosterSize })}</span>
          {pending > 0 ? (
            <span className="font-mono text-[11px] font-medium text-terre">{t("pending", { count: pending })}</span>
          ) : null}
        </div>
        <Button variant="ghost" onClick={loadRoster} disabled={!online} className="min-h-10">
          {t("loadRoster")}
        </Button>
      </div>
    </div>
  );
}
