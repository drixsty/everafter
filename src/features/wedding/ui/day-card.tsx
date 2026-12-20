import { getFormatter, getTranslations } from "next-intl/server";
import { cn } from "@/shared/lib/cn";
import type { WeddingDay } from "../domain/wedding-day";

const dayColor: Record<WeddingDay["code"], string> = {
  dot: "bg-sun",
  mairie: "bg-sky",
  "eglise-soiree": "bg-bubble",
};

/** Un jour du mariage, comme un plan numéroté sur la feuille de service. */
export async function DayCard({ day }: { readonly day: WeddingDay }) {
  const t = await getTranslations("programme");
  const tCommon = await getTranslations("common");
  const format = await getFormatter();
  const date = new Date(day.startsAt);

  return (
    <article className="reveal grid gap-6 rounded-[28px] border-2 border-ink bg-paper p-6 sm:grid-cols-[180px_1fr] sm:p-8">
      <div className={cn("flex flex-col justify-between gap-4 rounded-2xl border-2 border-ink p-4", dayColor[day.code])}>
        <span className="label-mono text-ink">{tCommon("day", { number: day.id })}</span>
        <span className="title-display text-6xl">{format.dateTime(date, { day: "2-digit" })}</span>
        <span className="font-mono text-xs uppercase">
          {format.dateTime(date, { month: "long" })} · {format.dateTime(date, { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
      <div className="flex flex-col gap-4">
        <h2 className="title-display text-3xl sm:text-4xl">{t(`days.${day.code}.title`)}</h2>
        <p className="max-w-xl leading-relaxed text-zinc">{t(`days.${day.code}.description`)}</p>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-2xl bg-cream p-3">
            <dt className="label-mono">{t("dress")}</dt>
            <dd className="font-medium">{t(`days.${day.code}.dress`)}</dd>
          </div>
          <div className="rounded-2xl bg-cream p-3">
            <dt className="label-mono">{t("venue")}</dt>
            <dd className="font-medium">{tCommon("toBeConfirmed")}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
