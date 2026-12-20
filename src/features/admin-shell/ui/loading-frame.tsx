import { useTranslations } from "next-intl";

/** Repère d'attente façon carton de montage. */
export function LoadingFrame() {
  const t = useTranslations("common");
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <span className="label-mono animate-pulse">{t("loading")}</span>
    </div>
  );
}
