import { getTranslations } from "next-intl/server";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { initLocale } from "@/i18n/init-page";
import { ChapterHeader } from "@/shared/ui/chapter-header";
import { Container } from "@/shared/ui/container";
import { Section } from "@/shared/ui/section";

const faq = ["invitation", "plusOne", "children", "rain"] as const;

export default async function InfosPage() {
  await initLocale();
  const t = await getTranslations("infos");
  const tCommon = await getTranslations("common");

  return (
    <Container className="flex flex-col gap-16 py-20">
      <ChapterHeader chapterLabel={tCommon("chapter", { number: t("chapter") })} title={t("title")} />
      <Section title={t("gifts.title")}>
        <p>{t("gifts.body")}</p>
      </Section>
      <Section title={t("faqTitle")}>
        <div className="flex flex-col">
          {faq.map((key) => (
            <details key={key} className="group border-b border-line py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink">
                <span>{t(`faq.${key}.q`)}</span>
                <span className="font-mono text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pt-3">{t(`faq.${key}.a`)}</p>
            </details>
          ))}
        </div>
      </Section>
      <Section title={t("contactTitle")} aside={<HiddenClue id="infos" />}>
        <p>{t("contactBody")}</p>
      </Section>
    </Container>
  );
}
