import { getTranslations } from "next-intl/server";
import { couple } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { LocaleSwitcher } from "@/shared/layout/locale-switcher";
import { Ligne } from "@/shared/ui/ligne";

/**
 * Le générique de fin : la signature Lonside Studio.
 * Seul endroit du site où l'on retrouve le noir, Antonio et la Ligne, comme au cinéma.
 */
export async function Credits() {
  const t = await getTranslations("studio");

  return (
    <footer className="mt-10 rounded-t-[40px] bg-ink py-20 text-paper">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-9 px-6 text-center">
        <span className="label-mono text-paper/50">{t("end")}</span>
        <div className="flex flex-col gap-2">
          <span className="label-mono text-paper/50">{t("episode")}</span>
          <span className="font-serif text-3xl text-sun">{t("story", { first: couple.first, second: couple.second })}</span>
        </div>
        <Ligne tone="snow" />
        <div className="flex flex-col gap-2">
          <span className="label-mono text-paper/50">{t("credit")}</span>
          <span className="signature text-4xl">Lonside Studio</span>
          <span className="text-sm text-paper/70">{t("tagline")}</span>
        </div>
        <LocaleSwitcher tone="snow" />
        <HiddenClue id="credits" className="text-paper/25 hover:text-sun" />
      </div>
    </footer>
  );
}
