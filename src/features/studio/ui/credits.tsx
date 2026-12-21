import { getTranslations } from "next-intl/server";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { yamlWeddingSource } from "@/features/wedding/infrastructure/yaml-wedding-source";
import { initLocale } from "@/i18n/init-page";
import { LocaleSwitcher } from "@/shared/layout/locale-switcher";

/** Pied de page minimaliste avec signature studio configurable et espace haut garanti. */
export async function Credits() {
  const locale = await initLocale();
  const [t, wedding] = await Promise.all([
    getTranslations("studio"),
    yamlWeddingSource.load(locale),
  ]);

  return (
    <div className="mt-auto pt-12 sm:pt-16">
      <footer className="border-t border-line bg-paper/75">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-6 text-center sm:flex-row sm:py-7 sm:text-left">
          <span className="text-sm font-medium tracking-[-0.01em] text-ink">
            {t("story", { first: wedding.couple.first, second: wedding.couple.second })}
          </span>

          <span className="inline-flex items-baseline gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
              {t("credit")}
            </span>
            <a
              href={wedding.studio.url}
              target="_blank"
              rel="noopener noreferrer"
              className="signature text-base leading-none text-ink transition-colors hover:text-cobalt"
            >
              {wedding.studio.name}
            </a>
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
