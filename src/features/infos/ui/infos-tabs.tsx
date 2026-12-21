"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { NdopBand } from "@/features/studio/ui/ndop-band";
import { cn } from "@/shared/lib/cn";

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

/** Page Infos : sélecteur en pilules centré + contenu ouvert directement sur le fond (sans timeline ni cadre englobant). */
export function InfosTabs() {
  const tInfos = useTranslations("infos");
  const tVoyage = useTranslations("voyage");
  const tTrad = useTranslations("traditions");
  const [tab, setTab] = useState<TabId>("pratique");
  const [openFaq, setOpenFaq] = useState<(typeof faqKeys)[number] | null>(null);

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
    <div className="flex w-full flex-col gap-7">
      {/* ─── Sélecteur en pilules centré (mobile & desktop) ─── */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label={tInfos("title")}
          className="grid w-full grid-cols-3 items-center gap-1 rounded-full bg-ecru p-1 ring-1 ring-ink/6 sm:inline-flex sm:w-auto"
        >
          {tabIds.map((id) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => select(id)}
                className={cn(
                  "inline-flex min-h-9 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-medium transition-all duration-200 sm:gap-2 sm:px-5 sm:text-sm",
                  active
                    ? "bg-paper text-ink shadow-sm"
                    : "text-zinc hover:text-ink",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                    active ? "bg-cobalt" : "hidden sm:block sm:bg-transparent",
                  )}
                />
                <span className="truncate whitespace-nowrap">{tInfos(`tabs.${id}`)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Contenu ouvert directement sur le fond ─── */}
      <div key={tab} role="tabpanel" className="min-w-0 animate-rise">
        {tab === "pratique" ? (
          <div className="grid gap-8 md:grid-cols-[1fr_1.35fr] md:items-start">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-1.5 border-b border-line pb-5">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-bronze">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />
                  <span>{tInfos("gifts.title")}</span>
                </span>
                <p className="text-sm leading-relaxed text-zinc">{tInfos("gifts.body")}</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
                    <span>{tInfos("contactTitle")}</span>
                  </span>
                  <HiddenClue id="infos" />
                </div>
                <p className="text-sm leading-relaxed text-zinc">{tInfos("contactBody")}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                {tInfos("faqTitle")}
              </span>
              <div className="divide-y divide-line border-y border-line">
                {faqKeys.map((key) => {
                  const isOpen = openFaq === key;
                  const panelId = `faq-panel-${key}`;
                  return (
                    <div key={key} className="py-1">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaq((curr) => (curr === key ? null : key))}
                        className="flex w-full cursor-pointer items-center justify-between gap-4 py-2.5 text-left text-sm font-semibold text-ink transition-colors hover:text-cobalt"
                      >
                        <span>{tInfos(`faq.${key}.q`)}</span>
                        <span
                          aria-hidden
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium transition-all duration-300 ease-soft",
                            isOpen
                              ? "rotate-45 bg-ink text-paper"
                              : "bg-ecru text-ink",
                          )}
                        >
                          +
                        </span>
                      </button>

                      <div
                        id={panelId}
                        role="region"
                        aria-hidden={!isOpen}
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-300 ease-soft",
                          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                        )}
                      >
                        <div className="overflow-hidden">
                          <p className="pb-3 pt-0.5 text-sm leading-relaxed text-zinc">
                            {tInfos(`faq.${key}.a`)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {tab === "voyage" ? (
          <div className="flex flex-col gap-6">
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {voyageKeys.map((key) => (
                <article key={key} className="flex flex-col gap-1 border-b border-line pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold tracking-[-0.02em] text-ink">
                      {tVoyage(`sections.${key}.title`)}
                    </h3>
                    {key === "money" ? <HiddenClue id="voyage" /> : null}
                  </div>
                  <p className="text-xs leading-relaxed text-zinc sm:text-[13px]">
                    {tVoyage(`sections.${key}.body`)}
                  </p>
                </article>
              ))}
            </div>
            <p className="text-center text-xs text-muted">{tVoyage("officialSource")}</p>
          </div>
        ) : null}

        {tab === "traditions" ? (
          <div className="flex flex-col gap-6">
            <NdopBand clue={<HiddenClue id="traditions" tone="dark" />} />
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {traditionKeys.map((key) => (
                <article key={key} className="flex flex-col gap-1.5 border-b border-line pb-4">
                  <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink">
                    {tTrad(`sections.${key}.title`)}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc">
                    {tTrad(`sections.${key}.body`)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
