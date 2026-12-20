import { getTranslations } from "next-intl/server";
import { scenes } from "@/features/journey/domain/scenes";
import { formatTimecode } from "@/features/journey/domain/timecode";
import { sceneBg } from "@/features/journey/ui/scene-color";
import { SceneLink } from "@/features/journey/ui/scene-link";
import { Sticker } from "@/features/journey/ui/stickers/sticker";
import { cn } from "@/shared/lib/cn";

const HOLES = 26;

/** Perforations de pellicule : la signature Studio, en version joueuse. */
const Sprockets = () => (
  <div aria-hidden className="flex justify-between gap-2 px-3 py-2">
    {Array.from({ length: HOLES }, (_, index) => (
      <span key={index} className="h-3 w-5 shrink-0 rounded-[4px] bg-cream" />
    ))}
  </div>
);

/** Le film en six scènes, sur une bande de pellicule qu'on fait défiler. */
export async function FilmStrip() {
  const t = await getTranslations("journey");
  const tNav = await getTranslations("nav");

  return (
    <section id="film" className="reveal flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="title-display text-4xl sm:text-5xl">{t("film.title")}</h2>
        <p className="text-zinc">{t("film.lead")}</p>
      </div>
      <div className="-mx-[6vw] overflow-x-auto [scrollbar-width:none] sm:mx-0">
        <div className="w-max min-w-full rounded-none bg-ink sm:rounded-[28px]">
          <Sprockets />
          <ol className="flex gap-3 px-3">
            {scenes.map((scene) => (
              <li key={scene.key}>
                <SceneLink
                  href={scene.href}
                  className={cn(
                    "group flex h-56 w-44 flex-col justify-between rounded-xl border-2 border-ink p-4 transition-transform duration-300 ease-bounce hover:-translate-y-1 hover:-rotate-1",
                    sceneBg[scene.color],
                  )}
                >
                  <span className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                    <span>{t("scene", { number: String(scene.number).padStart(2, "0") })}</span>
                    <span className="opacity-60">{formatTimecode(scene.runtime)}</span>
                  </span>
                  <Sticker name={scene.sticker} className="mx-auto h-20 w-20 transition-transform group-hover:scale-110" />
                  <span className="flex flex-col">
                    <span className="title-display text-2xl">{tNav(scene.key)}</span>
                    <span className="text-xs text-ink/70">{t(`taglines.${scene.key}`)}</span>
                  </span>
                </SceneLink>
              </li>
            ))}
          </ol>
          <Sprockets />
        </div>
      </div>
    </section>
  );
}
