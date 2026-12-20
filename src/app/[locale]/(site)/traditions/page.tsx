import { getTranslations } from "next-intl/server";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { NdopBand } from "@/features/studio/ui/ndop-band";
import { initLocale } from "@/i18n/init-page";
import { ChapterHeader } from "@/shared/ui/chapter-header";
import { Container } from "@/shared/ui/container";
import { Section } from "@/shared/ui/section";

const sections = ["dot", "ndop", "yemba", "lexicon"] as const;

export default async function TraditionsPage() {
  await initLocale();
  const t = await getTranslations("traditions");
  const tCommon = await getTranslations("common");

  return (
    <>
      <Container className="flex flex-col gap-16 pt-20">
        <ChapterHeader chapterLabel={tCommon("chapter", { number: t("chapter") })} title={t("title")} lead={t("lead")} />
      </Container>
      <NdopBand className="my-16" clue={<HiddenClue id="traditions" className="text-ndop-soft hover:text-snow" />} />
      <Container className="grid gap-10 pb-20 md:grid-cols-2">
        {sections.map((key) => (
          <Section key={key} title={t(`sections.${key}.title`)}>
            <p>{t(`sections.${key}.body`)}</p>
          </Section>
        ))}
      </Container>
    </>
  );
}
