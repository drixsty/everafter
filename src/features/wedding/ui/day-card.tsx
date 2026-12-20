import { getFormatter, getTranslations } from "next-intl/server";
import { MonoLabel } from "@/shared/ui/mono-label";
import type { WeddingDay } from "../domain/wedding-day";

/** Une carte par jour : repère « J1 · 10:00 », titre, description, tenue, lieu. */
export async function DayCard({ day }: { readonly day: WeddingDay }) {
  const t = await getTranslations("programme");
  const tCommon = await getTranslations("common");
  const format = await getFormatter();
  const date = new Date(day.startsAt);

  return (
    <article className="grid gap-6 border-t-2 border-ink pt-6 md:grid-cols-[200px_1fr]">
      <div className="flex flex-col gap-1">
        <MonoLabel className="text-ink">{tCommon("day", { number: day.id })}</MonoLabel>
        <span className="font-display text-5xl font-bold">{format.dateTime(date, { day: "2-digit", month: "short" })}</span>
        <MonoLabel>{format.dateTime(date, { hour: "2-digit", minute: "2-digit" })}</MonoLabel>
      </div>
      <div className="flex flex-col gap-4">
        <h2 className="title-display text-4xl">{t(`days.${day.code}.title`)}</h2>
        <p className="max-w-xl leading-relaxed text-zinc">{t(`days.${day.code}.description`)}</p>
        <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="label-mono">{t("dress")}</dt>
            <dd>{t(`days.${day.code}.dress`)}</dd>
          </div>
          <div>
            <dt className="label-mono">{t("venue")}</dt>
            <dd>{tCommon("toBeConfirmed")}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
