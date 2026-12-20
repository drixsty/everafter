"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { couple } from "@/config/wedding";
import { Ligne } from "@/shared/ui/ligne";

const SEEN_KEY = "everafter:cold-open";

/**
 * Ouverture « cold open » à la Lonside Studio : écran noir, carton mono,
 * prénoms en Antonio, la Ligne, puis fondu au noir de 500 ms.
 * L'animation est en CSS pur : elle fonctionne même sans JavaScript.
 */
export function ColdOpen() {
  const t = useTranslations("studio");
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SEEN_KEY)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setVisible(false);
        return;
      }
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // sessionStorage indisponible : on joue l'ouverture.
    }
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden
      onClick={() => setVisible(false)}
      className="fixed inset-0 z-[60] flex cursor-pointer flex-col justify-center gap-6 bg-ink px-[8vw] text-snow [animation:fade-black_500ms_var(--ease-studio)_2.6s_both]"
    >
      <span className="label-mono text-[#a1a1aa] animate-rise">{t("presents")}</span>
      <span className="title-display text-6xl leading-[1.08] [animation:rise_350ms_var(--ease-studio)_0.6s_both] sm:text-8xl">
        {couple.first}
        <br />
        {couple.second}
      </span>
      <Ligne tone="snow" className="w-1/3 [animation-delay:1.2s]" />
      <span className="label-mono text-[#a1a1aa] [animation:rise_350ms_var(--ease-studio)_1.5s_both]">{t("episode")}</span>
    </div>
  );
}
