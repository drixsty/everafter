import { useTranslations } from "next-intl";
import { Ligne } from "@/shared/ui/ligne";

export function RsvpSuccess() {
  const t = useTranslations("rsvp.success");
  return (
    <div role="status" className="flex flex-col gap-4 rounded-xl border border-sage/35 bg-sage/8 p-7 text-ink animate-rise">
      <span className="label-mono text-sage">RSVP</span>
      <span className="title-display text-4xl text-ink">{t("title")}</span>
      <Ligne tone="ink" />
      <p className="max-w-md text-sm leading-relaxed text-zinc">{t("body")}</p>
    </div>
  );
}
