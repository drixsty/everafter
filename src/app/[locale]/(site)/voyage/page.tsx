import { getTranslations } from "next-intl/server";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { TravelChecklist } from "@/features/voyage/ui/travel-checklist";
import { initLocale } from "@/i18n/init-page";
import { MonoLabel } from "@/shared/ui/mono-label";
import { Section } from "@/shared/ui/section";

const sections = ["visa", "health", "weather", "hotels", "money", "contacts"] as const;

export default async function VoyagePage() {
  await initLocale();
  const t = await getTranslations("voyage");
  const tCommon = await getTranslations("common");

  return (
    <Scene sceneKey="voyage" hero={<SceneHero sceneKey="voyage" title={t("title")} lead={t("lead")} />}>
      <TravelChecklist />
      <div className="grid gap-6 md:grid-cols-2">
        {sections.map((key, index) => (
          <Section
            key={key}
            shot={tCommon("shot", { number: String(index + 1).padStart(2, "0") })}
            title={t(`sections.${key}.title`)}
            aside={key === "money" ? <HiddenClue id="voyage" /> : undefined}
          >
            <p>{t(`sections.${key}.body`)}</p>
          </Section>
        ))}
      </div>
      <MonoLabel as="p" className="text-center">
        {t("officialSource")}
      </MonoLabel>
    </Scene>
  );
}
