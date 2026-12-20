import { getTranslations } from "next-intl/server";
import { city, couple, weddingStartsAt } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { ColdOpen } from "@/features/studio/ui/cold-open";
import { Countdown } from "@/features/wedding/ui/countdown";
import { initLocale } from "@/i18n/init-page";
import { Link } from "@/i18n/navigation";
import { navItems } from "@/shared/layout/nav-items";
import { buttonClasses } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";
import { Ligne } from "@/shared/ui/ligne";
import { MonoLabel } from "@/shared/ui/mono-label";

export default async function HomePage() {
  await initLocale();
  const t = await getTranslations("home");
  const tNav = await getTranslations("nav");
  const tStudio = await getTranslations("studio");
  const tCommon = await getTranslations("common");

  return (
    <>
      <ColdOpen />
      <section className="bg-ink py-24 text-snow sm:py-32">
        <Container className="flex flex-col gap-8">
          <MonoLabel className="text-[#a1a1aa]">{tStudio("episode")}</MonoLabel>
          <h1 className="title-display text-[18vw] leading-[1.08] sm:text-[10rem]">
            {couple.first}
            <br />
            <span className="font-serif text-[0.5em] normal-case text-ndop-soft">&amp;</span> {couple.second}
          </h1>
          <Ligne tone="snow" className="w-1/3" />
          <MonoLabel className="text-[#a1a1aa]">{t("dateLine", { city })}</MonoLabel>
        </Container>
      </section>

      <Container className="flex flex-col gap-16 py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <p className="max-w-2xl text-xl leading-relaxed text-zinc">{t("lead")}</p>
          <HiddenClue id="home" />
        </div>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <Countdown target={weddingStartsAt} />
          <Link href="/rsvp" className={buttonClasses("ndop")}>
            {tCommon("confirmPresence")}
          </Link>
        </div>

        <section className="flex flex-col gap-4">
          <MonoLabel className="text-ink">{t("chaptersTitle")}</MonoLabel>
          <ol className="flex flex-col">
            {navItems.map((item, index) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="group grid grid-cols-[3rem_1fr] items-baseline gap-4 border-t border-line py-5 sm:grid-cols-[4rem_1fr_1fr]"
                >
                  <span className="label-mono">{String(index + 1).padStart(2, "0")}</span>
                  <span className="title-display text-4xl transition-transform duration-300 ease-studio group-hover:translate-x-2">
                    {tNav(item.key)}
                  </span>
                  <span className="col-start-2 text-zinc sm:col-start-3">{t(`chapters.${item.key}`)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <MonoLabel as="p">{t("clueHint")}</MonoLabel>
      </Container>
    </>
  );
}
