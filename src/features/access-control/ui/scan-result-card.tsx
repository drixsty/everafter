import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { ScanResult } from "../domain/scan";

/** Plein écran lisible à un mètre : vert sauge = entrée accordée, terre cuite = refus. */
export function ScanResultCard({ result, onNext }: { readonly result: ScanResult; readonly onNext: () => void }) {
  const t = useTranslations("scan");
  const tInvitation = useTranslations("invitation");
  const granted = result.kind === "ok";

  return (
    <div
      role="status"
      className={cn(
        "flex flex-col gap-5 rounded-[24px] p-8 text-paper shadow-xl animate-rise",
        granted ? "bg-sage" : "bg-terre",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/18 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-paper">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-paper" />
          <span>{result.offline ? t("offline") : t("online")}</span>
        </span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-lg font-bold">
          {granted ? "✓" : "×"}
        </span>
      </div>

      <span className="title-display text-4xl sm:text-5xl">{t(`result.${result.kind}`)}</span>
      {result.guestName ? (
        <span className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{result.guestName}</span>
      ) : null}

      {granted ? (
        <span className="inline-flex w-fit items-center rounded-full bg-white/18 px-4 py-1.5 font-mono text-sm font-medium text-paper">
          {result.tableLabel
            ? `${tInvitation("table")} ${result.tableLabel} · ${tInvitation("seat")} ${result.seatNumber}`
            : tInvitation("free")}
          {result.partySize && result.partySize > 1 ? ` · ×${result.partySize}` : ""}
        </span>
      ) : null}

      <button
        type="button"
        onClick={onNext}
        autoFocus
        className="mt-2 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full bg-paper px-6 text-xs font-semibold uppercase tracking-[0.1em] text-ink shadow-sm transition-colors hover:bg-ecru"
      >
        {t("next")}
      </button>
    </div>
  );
}
