import { getFormatter, getTranslations } from "next-intl/server";
import { rsvpDeadline } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { RsvpForm } from "@/features/rsvp/ui/rsvp-form";
import { initLocale } from "@/i18n/init-page";
import { ChapterHeader } from "@/shared/ui/chapter-header";
import { Container } from "@/shared/ui/container";
import { MonoLabel } from "@/shared/ui/mono-label";

export default async function RsvpPage() {
  await initLocale();
  const t = await getTranslations("rsvp");
  const tCommon = await getTranslations("common");
  const format = await getFormatter();

  return (
    <Container size="text" className="flex flex-col gap-12 py-20">
      <ChapterHeader
        chapterLabel={tCommon("chapter", { number: t("chapter") })}
        title={t("title")}
        lead={t("lead")}
        aside={<HiddenClue id="rsvp" />}
      />
      <MonoLabel as="p" className="text-terre">
        {t("deadline", { date: format.dateTime(new Date(rsvpDeadline), { dateStyle: "long" }) })}
      </MonoLabel>
      <RsvpForm />
    </Container>
  );
}
