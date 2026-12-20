import { getFormatter, getTranslations } from "next-intl/server";
import { rsvpDeadline } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { RsvpForm } from "@/features/rsvp/ui/rsvp-form";
import { initLocale } from "@/i18n/init-page";

export default async function RsvpPage() {
  await initLocale();
  const t = await getTranslations("rsvp");
  const format = await getFormatter();
  const deadline = t("deadline", { date: format.dateTime(new Date(rsvpDeadline), { dateStyle: "long" }) });

  return (
    <Scene
      sceneKey="rsvp"
      hero={
        <SceneHero
          sceneKey="rsvp"
          title={t("title")}
          lead={t("lead")}
          aside={
            <span className="inline-flex rounded-full bg-champagne px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ndop">
              {deadline}
            </span>
          }
        />
      }
    >
      <section className="soft-shadow relative mx-auto w-full max-w-3xl rounded-2xl bg-paper p-6 ring-1 ring-ink/6 sm:p-9">
        <div className="absolute right-4 top-4">
          <HiddenClue id="rsvp" />
        </div>
        <RsvpForm />
      </section>
    </Scene>
  );
}
