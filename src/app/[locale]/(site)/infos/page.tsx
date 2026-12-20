import { getTranslations } from "next-intl/server";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { initLocale } from "@/i18n/init-page";
import { Section } from "@/shared/ui/section";

const faq = ["invitation", "plusOne", "children", "rain"] as const;

export default async function InfosPage() {
  await initLocale();
  const t = await getTranslations("infos");
  const tCommon = await getTranslations("common");

  return (
    <Scene sceneKey="infos" hero={<SceneHero sceneKey="infos" title={t("title")} />}>
      <Section shot={tCommon("shot", { number: "01" })} title={t("gifts.title")}>
        <p>{t("gifts.body")}</p>
      </Section>
      <Section shot={tCommon("shot", { number: "02" })} title={t("faqTitle")}>
        <div className="flex flex-col gap-2">
          {faq.map((key) => (
            <details key={key} className="group rounded-2xl border-2 border-line bg-cream px-4 py-3 open:border-ink open:bg-lilac/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                <span>{t(`faq.${key}.q`)}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink font-mono transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pt-3">{t(`faq.${key}.a`)}</p>
            </details>
          ))}
        </div>
      </Section>
      <Section shot={tCommon("shot", { number: "03" })} title={t("contactTitle")} aside={<HiddenClue id="infos" />}>
        <p>{t("contactBody")}</p>
      </Section>
    </Scene>
  );
}
