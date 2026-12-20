"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { saveTheDate } from "@/config/wedding";

/**
 * Vidéo d'ambiance save the date en fond d'accueil : muette, en boucle,
 * automatiquement mise en pause avec `prefers-reduced-motion` ou hors visibilité.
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
        className="absolute inset-0 h-full w-full object-cover opacity-55"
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
        className="absolute bottom-5 right-5 z-20 flex h-9 w-9 items-center justify-center rounded-sm border border-line bg-paper/90 text-ink backdrop-blur-sm transition-colors hover:border-ink"
      >
        <span aria-hidden className="font-mono text-[10px]">
          {playing ? "❚❚" : "▶"}
        </span>
      </button>
    </>
  );
}
