import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { ScanResult } from "../domain/scan";

/** Plein écran lisible à un mètre : vert/indigo = entrée, noir = refus. */
export function ScanResultCard({ result, onNext }: { readonly result: ScanResult; readonly onNext: () => void }) {
  const t = useTranslations("scan");
  const tInvitation = useTranslations("invitation");
  const granted = result.kind === "ok";

  return (
    <div
      role="status"
      className={cn("flex flex-col gap-4 p-8 text-snow animate-rise", granted ? "bg-ndop" : "bg-ink")}
    >
      <span className="label-mono text-[#d4d4d8]">{result.offline ? t("offline") : t("online")}</span>
      <span className="title-display text-5xl">{t(`result.${result.kind}`)}</span>
      {result.guestName ? <span className="font-serif text-3xl">{result.guestName}</span> : null}
      {granted ? (
        <span className="font-mono text-lg">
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
        className="mt-4 min-h-12 self-stretch border border-snow font-mono text-xs uppercase tracking-[0.12em]"
      >
        {t("next")}
      </button>
    </div>
  );
}
