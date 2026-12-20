import { getTranslations } from "next-intl/server";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { NdopBand } from "@/features/studio/ui/ndop-band";
import { initLocale } from "@/i18n/init-page";
import { Section } from "@/shared/ui/section";

const sections = ["dot", "ndop", "yemba", "lexicon"] as const;

export default async function TraditionsPage() {
  await initLocale();
  const t = await getTranslations("traditions");
  const tCommon = await getTranslations("common");

  return (
    <Scene sceneKey="traditions" hero={<SceneHero sceneKey="traditions" title={t("title")} lead={t("lead")} />}>
      <NdopBand clue={<HiddenClue id="traditions" className="text-ndop-soft hover:text-sun" />} />
      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((key, index) => (
          <Section key={key} shot={tCommon("shot", { number: String(index + 1).padStart(2, "0") })} title={t(`sections.${key}.title`)}>
            <p>{t(`sections.${key}.body`)}</p>
          </Section>
        ))}
      </div>
    </Scene>
  );
}
