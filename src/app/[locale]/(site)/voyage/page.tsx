import { getTranslations } from "next-intl/server";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { initLocale } from "@/i18n/init-page";
import { ChapterHeader } from "@/shared/ui/chapter-header";
import { Container } from "@/shared/ui/container";
import { MonoLabel } from "@/shared/ui/mono-label";
import { Section } from "@/shared/ui/section";

const checklist = ["visa", "letter", "vaccine", "malaria", "flights", "hotel"] as const;
const sections = ["visa", "health", "weather", "hotels", "money", "contacts"] as const;

export default async function VoyagePage() {
  await initLocale();
  const t = await getTranslations("voyage");
  const tCommon = await getTranslations("common");

  return (
    <Container className="flex flex-col gap-16 py-20">
      <ChapterHeader chapterLabel={tCommon("chapter", { number: t("chapter") })} title={t("title")} lead={t("lead")} />

      <section className="flex flex-col gap-4 bg-ink p-8 text-snow">
        <MonoLabel className="text-[#a1a1aa]">{t("checklistTitle")}</MonoLabel>
        <ol className="flex flex-col">
          {checklist.map((key, index) => (
            <li key={key} className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-zinc py-3">
              <span className="font-mono text-xs text-[#a1a1aa]">{String(index + 1).padStart(2, "0")}</span>
              <span>{t(`checklist.${key}`)}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid gap-10 md:grid-cols-2">
        {sections.map((key) => (
          <Section
            key={key}
            title={t(`sections.${key}.title`)}
            aside={key === "money" ? <HiddenClue id="voyage" /> : undefined}
          >
            <p>{t(`sections.${key}.body`)}</p>
          </Section>
        ))}
      </div>
      <MonoLabel as="p">{t("officialSource")}</MonoLabel>
    </Container>
  );
}
