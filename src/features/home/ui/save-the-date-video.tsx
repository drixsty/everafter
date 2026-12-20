"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { saveTheDate } from "@/config/wedding";

/**
 * Le save the date défile en fond. Muet, en boucle, mis en pause si l'invité
 * préfère moins d'animations, si l'onglet est caché, ou à sa demande.
 */
export function SaveTheDateVideo() {
  const t = useTranslations("home.video");
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      video.pause();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlaying(false);
    }
    const onVisibility = () => (document.hidden ? video.pause() : playing && void video.play().catch(() => {}));
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playing]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {});
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  if (failed) return null;

  return (
    <>
      <video
        ref={ref}
        aria-hidden
        title={t("label")}
        className="absolute inset-0 h-full w-full object-cover"
        src={saveTheDate.src}
        poster={saveTheDate.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t("pause") : t("play")}
        className="absolute right-4 top-24 z-20 flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-paper text-ink"
      >
        <span aria-hidden className="font-mono text-xs">{playing ? "❚❚" : "▶"}</span>
      </button>
    </>
  );
}
