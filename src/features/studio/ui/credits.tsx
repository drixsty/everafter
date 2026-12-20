import { getTranslations } from "next-intl/server";
import { couple } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { LocaleSwitcher } from "@/shared/layout/locale-switcher";

/** Pied de page minimaliste avec signature Lonside Studio unique et espace haut garanti. */
export async function Credits() {
  const t = await getTranslations("studio");

  return (
    <div className="mt-auto pt-12 sm:pt-16">
      <footer className="border-t border-line bg-cream/60">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-6 text-center sm:flex-row sm:py-7 sm:text-left">
          <span className="font-serif text-sm italic text-ndop">
            {t("story", { first: couple.first, second: couple.second })}
          </span>

          <span className="inline-flex items-baseline gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {t("credit")}
            </span>
            <span className="signature text-base leading-none text-ndop">
              Lonside Studio
            </span>
          </span>

          <div className="flex items-center gap-4">
            <LocaleSwitcher tone="ink" />
            <HiddenClue id="credits" />
          </div>
        </div>
      </footer>
    </div>
  );
}
