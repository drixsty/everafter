"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useFormatter, useTranslations } from "next-intl";
import { useWedding } from "@/features/wedding/ui/wedding-provider";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { RsvpForm } from "./rsvp-form";

interface RsvpDrawerContextValue {
  readonly isOpen: boolean;
  readonly open: () => void;
  readonly close: () => void;
}

const RsvpDrawerContext = createContext<RsvpDrawerContextValue | null>(null);

export function useRsvpDrawer(): RsvpDrawerContextValue {
  const ctx = useContext(RsvpDrawerContext);
  if (!ctx) {
    return { isOpen: false, open: () => {}, close: () => {} };
  }
  return ctx;
}

/**
 * Tiroir RSVP partagé sur tout le site, au même design flottant que la sidebar de dépôt photo.
 */
export function RsvpDrawerProvider({
  children,
  whoPromptIds,
}: {
  readonly children: ReactNode;
  readonly whoPromptIds?: readonly string[];
}) {
  const t = useTranslations("rsvp");
  const tNav = useTranslations("nav");
  const { rsvpDeadline } = useWedding();
  const format = useFormatter();
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  const value = useMemo(() => ({ isOpen, open, close }), [isOpen, open, close]);
  const deadline = t("deadline", {
    date: format.dateTime(new Date(rsvpDeadline), { dateStyle: "long" }),
  });

  return (
    <RsvpDrawerContext.Provider value={value}>
      {children}

      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("title")}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <div
            aria-hidden
            onClick={close}
            className="fixed inset-0 bg-midnight/40 backdrop-blur-[2px] animate-backdrop-in"
          />

          <aside className="relative z-10 flex h-full w-full max-w-3xl flex-col overflow-hidden bg-paper shadow-2xl ring-1 ring-ink/10 animate-drawer-in sm:m-3 sm:h-[calc(100dvh-1.5rem)] sm:rounded-[24px]">
            {/* En-tête identique à la sidebar de dépôt d'image */}
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5 sm:px-7">
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-ecru px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-zinc">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
                    <span>{tNav("rsvp")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-2.5 py-0.5 text-[10px] font-medium text-ink ring-1 ring-ink/8">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />
                    <span>{deadline}</span>
                  </span>
                  <HiddenClue id="rsvp" />
                </div>
                <h2 className="title-display text-2xl text-ink">{t("title")}</h2>
                <p className="text-xs leading-relaxed text-zinc">{t("lead")}</p>
              </div>

              <button
                type="button"
                onClick={close}
                aria-label={tNav("close")}
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ecru text-sm text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                ×
              </button>
            </div>

            {/* Corps défilable du formulaire RSVP */}
            <div className="flex-1 overflow-y-auto px-6 py-5 sm:px-7">
              <RsvpForm onClose={close} whoPromptIds={whoPromptIds} />
            </div>
          </aside>
        </div>
      ) : null}
    </RsvpDrawerContext.Provider>
  );
}
