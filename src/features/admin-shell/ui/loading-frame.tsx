import { useTranslations } from "next-intl";

/** Repère d'attente sobre signé Lonside Studio. */
export function LoadingFrame() {
  const t = useTranslations("common");
  return (
    <div className="flex min-h-[42vh] flex-col items-center justify-center gap-3">
      <span aria-hidden className="h-2.5 w-2.5 animate-pulse rounded-full bg-cobalt" />
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
        {t("loading")}
      </span>
    </div>
  );
}
