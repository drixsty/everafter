import { useTranslations } from "next-intl";
import { Ligne } from "@/shared/ui/ligne";

export function RsvpSuccess() {
  const t = useTranslations("rsvp.success");
  return (
    <div role="status" className="flex flex-col gap-5 rounded-[28px] border-2 border-ink bg-leaf p-10 text-ink animate-rise">
      <span className="title-display text-6xl">{t("title")}</span>
      <Ligne />
      <p className="max-w-md text-lg text-ink/80">{t("body")}</p>
    </div>
  );
}
