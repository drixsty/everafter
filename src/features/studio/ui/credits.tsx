import { getTranslations } from "next-intl/server";
import { couple } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { Ligne } from "@/shared/ui/ligne";
import { LocaleSwitcher } from "@/shared/layout/locale-switcher";

/** Pied de page en générique de film : la signature Lonside Studio. */
export async function Credits() {
  const t = await getTranslations("studio");

  return (
    <footer className="mt-32 bg-ink py-24 text-snow">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-10 px-6 text-center">
        <span className="label-mono text-[#a1a1aa]">{t("end")}</span>
        <div className="flex flex-col gap-2">
          <span className="label-mono text-[#a1a1aa]">{t("episode")}</span>
          <span className="font-serif text-3xl">{t("story", { first: couple.first, second: couple.second })}</span>
        </div>
        <Ligne tone="snow" />
        <div className="flex flex-col gap-2">
          <span className="label-mono text-[#a1a1aa]">{t("credit")}</span>
          <span className="font-display text-4xl font-bold uppercase tracking-wide">Lonside Studio</span>
          <span className="text-sm text-[#d4d4d8]">{t("tagline")}</span>
        </div>
        <LocaleSwitcher tone="snow" />
        <HiddenClue id="credits" className="text-zinc hover:text-muted" />
      </div>
    </footer>
  );
}
