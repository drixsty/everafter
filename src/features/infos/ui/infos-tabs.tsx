"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { NdopBand } from "@/features/studio/ui/ndop-band";
import { TravelChecklist } from "@/features/voyage/ui/travel-checklist";
import { cn } from "@/shared/lib/cn";
import { MonoLabel } from "@/shared/ui/mono-label";

const tabIds = ["pratique", "voyage", "traditions"] as const;
type TabId = (typeof tabIds)[number];

const faqKeys = ["invitation", "plusOne", "children", "rain"] as const;
const voyageKeys = ["visa", "health", "weather", "hotels", "money", "contacts"] as const;
const traditionKeys = ["dot", "ndop", "yemba", "lexicon"] as const;

const readHash = (): TabId => {
  if (typeof window === "undefined") return "pratique";
  const hash = window.location.hash.replace("#", "");
  return tabIds.includes(hash as TabId) ? (hash as TabId) : "pratique";
};

/** Feuillet Infos compact et unifié avec Programme et Jeux (3 onglets en ligne). */
export function InfosTabs() {
  const tInfos = useTranslations("infos");
  const tVoyage = useTranslations("voyage");
  const tTrad = useTranslations("traditions");
  const [tab, setTab] = useState<TabId>("pratique");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTab(readHash());
    const onHash = () => setTab(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const select = (next: TabId) => {
    setTab(next);
    window.history.replaceState(null, "", `#${next}`);
  };

  return (
    <div className="soft-shadow w-full overflow-hidden rounded-2xl bg-paper ring-1 ring-ink/6">
      <div
        role="tablist"
        aria-label={tInfos("title")}
        className="grid grid-cols-3 divide-x divide-line border-b border-line bg-cream/45"
      >
        {tabIds.map((id, idx) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => select(id)}
              className={cn(
                "relative flex cursor-pointer items-center justify-center gap-2 px-3 py-3.5 text-center transition-colors sm:px-5 sm:py-4",
                active ? "bg-paper text-ndop" : "text-muted hover:bg-paper/65 hover:text-ink",
              )}
            >
              {active ? (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2.5px] bg-ndop" />
              ) : null}
              <span
                className={cn(
                  "hidden font-mono text-[10px] uppercase tracking-[0.12em] sm:inline",
                  active ? "text-gold" : "text-muted/70",
                )}
              >
                0{idx + 1}
              </span>
              <span className="truncate font-serif text-base font-medium sm:text-lg">
                {tInfos(`tabs.${id}`)}
              </span>
            </button>
          );
        })}
      </div>

      <div key={tab} role="tabpanel" className="p-6 animate-rise sm:p-8">
        {tab === "pratique" ? (
          <div className="grid gap-6 md:grid-cols-[1fr_1.4fr] md:items-start">
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5 border-b border-line pb-5">
                <span className="label-mono text-gold">{tInfos("gifts.title")}</span>
                <p className="text-sm leading-relaxed text-zinc">{tInfos("gifts.body")}</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="label-mono text-ndop">{tInfos("contactTitle")}</span>
                  <HiddenClue id="infos" />
                </div>
                <p className="text-sm leading-relaxed text-zinc">{tInfos("contactBody")}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="label-mono pb-1">{tInfos("faqTitle")}</span>
              <div className="divide-y divide-line border-y border-line">
                {faqKeys.map((key) => (
                  <details key={key} className="group py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink">
                      <span>{tInfos(`faq.${key}.q`)}</span>
                      <span className="font-mono text-xs text-muted transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="pt-2 text-xs leading-relaxed text-zinc sm:text-sm">{tInfos(`faq.${key}.a`)}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "voyage" ? (
          <div className="flex flex-col gap-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start">
              <TravelChecklist />
              <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {voyageKeys.map((key) => (
                  <article key={key} className="flex flex-col gap-1 border-b border-line pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-xl font-medium text-ndop">
                        {tVoyage(`sections.${key}.title`)}
                      </h3>
                      {key === "money" ? <HiddenClue id="voyage" /> : null}
                    </div>
                    <p className="text-xs leading-relaxed text-zinc">{tVoyage(`sections.${key}.body`)}</p>
                  </article>
                ))}
              </div>
            </div>
            <MonoLabel as="p" className="text-center">
              {tVoyage("officialSource")}
            </MonoLabel>
          </div>
        ) : null}

        {tab === "traditions" ? (
          <div className="flex flex-col gap-6">
            <NdopBand clue={<HiddenClue id="traditions" tone="dark" />} />
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {traditionKeys.map((key) => (
                <article key={key} className="flex flex-col gap-1.5 border-b border-line pb-4">
                  <h3 className="font-serif text-2xl font-medium text-ndop">
                    {tTrad(`sections.${key}.title`)}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc">{tTrad(`sections.${key}.body`)}</p>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
