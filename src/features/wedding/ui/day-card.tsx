import { getFormatter, getTranslations } from "next-intl/server";
import { city } from "@/config/wedding";
import { cn } from "@/shared/lib/cn";
import type { WeddingDay } from "../domain/wedding-day";

const dayTone: Record<WeddingDay["code"], string> = {
  dot: "bg-champagne/80 text-ndop ring-1 ring-gold/30",
  mairie: "bg-ndop text-white",
  "eglise-soiree": "bg-sage text-white",
};

const dayRule: Record<WeddingDay["code"], string> = {
  dot: "bg-gold/55",
  mairie: "bg-champagne/45",
  "eglise-soiree": "bg-champagne/45",
};

/**
 * Fiche éditoriale d'une journée de mariage :
 * cartouche date sculpté + titre serif + encarts Tenue & Lieu.
 */
export async function DayCard({ day }: { readonly day: WeddingDay }) {
  const t = await getTranslations("programme");
  const tCommon = await getTranslations("common");
  const format = await getFormatter();
  const date = new Date(day.startsAt);

  return (
    <article className="reveal soft-shadow grid gap-5 rounded-[26px] bg-paper p-5 transition-all duration-300 ease-soft hover:-translate-y-0.5 sm:grid-cols-[175px_1fr] sm:gap-7 sm:p-6 xl:grid-cols-[176px_1.35fr_224px] xl:items-stretch">
      {/* Cartouche date avec ornement losange */}
      <div className={cn("flex flex-col items-center justify-between gap-3 rounded-2xl px-4 py-5 text-center", dayTone[day.code])}>
        <span className="flex w-full items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] opacity-85">
          <span aria-hidden className={cn("h-px flex-1", dayRule[day.code])} />
          <span>{tCommon("day", { number: day.id })}</span>
          <span aria-hidden className={cn("h-px flex-1", dayRule[day.code])} />
        </span>

        <span className="title-display text-6xl leading-none sm:text-[68px]">
          {format.dateTime(date, { day: "2-digit" })}
        </span>

        <span className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-85">
          {format.dateTime(date, { month: "long" })} · {format.dateTime(date, { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      {/* Titre et description */}
      <div className="flex flex-col justify-center gap-2.5">
        <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-gold">
          <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-gold" />
          <span>{city}</span>
          <span aria-hidden className="h-px w-6 bg-gold/45" />
          <span className="text-muted">{tCommon("day", { number: String(day.id).padStart(2, "0") })}</span>
        </span>
        <h2 className="title-display text-3xl text-ndop sm:text-4xl">{t(`days.${day.code}.title`)}</h2>
        <p className="max-w-xl text-[14px] leading-[1.7] text-zinc sm:text-[15px]">
          {t(`days.${day.code}.description`)}
        </p>
      </div>

      {/* Encarts pratiques */}
      <dl className="grid gap-2.5 text-sm sm:col-span-2 sm:grid-cols-2 xl:col-span-1 xl:grid-cols-1 xl:content-center">
        <div className="rounded-2xl bg-cream px-4 py-3 ring-1 ring-ink/5">
          <dt className="mb-1 flex items-center gap-1.5 label-mono">
            <span aria-hidden className="h-1.5 w-1.5 rotate-45 border border-gold" />
            {t("dress")}
          </dt>
          <dd className="font-medium text-ink">{t(`days.${day.code}.dress`)}</dd>
        </div>
        <div className="rounded-2xl bg-cream px-4 py-3 ring-1 ring-ink/5">
          <dt className="mb-1 flex items-center gap-1.5 label-mono">
            <span aria-hidden className="h-1.5 w-1.5 rotate-45 border border-ndop/60" />
            {t("venue")}
          </dt>
          <dd className="font-medium text-ink">{tCommon("toBeConfirmed")}</dd>
        </div>
      </dl>
    </article>
  );
}
