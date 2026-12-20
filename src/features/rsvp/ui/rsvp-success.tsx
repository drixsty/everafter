import { useTranslations } from "next-intl";
import { Ligne } from "@/shared/ui/ligne";

export function RsvpSuccess() {
  const t = useTranslations("rsvp.success");
  return (
    <div role="status" className="flex flex-col gap-5 bg-ink p-10 text-snow animate-rise">
      <span className="title-display text-6xl">{t("title")}</span>
      <Ligne tone="snow" />
      <p className="max-w-md text-lg text-[#d4d4d8]">{t("body")}</p>
    </div>
  );
}
