"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { albumCategories, type AlbumCategory, type PublicAlbumPhoto } from "../domain/album-photo";
import { GuestUploadForm } from "./guest-upload-form";

type Filter = "all" | AlbumCategory;
const filters: readonly Filter[] = ["all", ...albumCategories];

const primaryActionClass =
  "inline-flex items-center justify-center gap-2 rounded-md bg-ndop font-medium text-paper shadow-sm transition-colors hover:bg-cobalt disabled:pointer-events-none disabled:opacity-45";

/** Galerie publique participative : même feuillet et mêmes onglets plats que Programme, Infos et Jeux. */
export function PhotoAlbum({ photos }: { readonly photos: readonly PublicAlbumPhoto[] }) {
  const t = useTranslations("album");
  const [filter, setFilter] = useState<Filter>("all");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visible = filter === "all" ? photos : photos.filter((photo) => photo.category === filter);

  useEffect(() => {
    if (!uploadOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setUploadOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [uploadOpen]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") setActiveIndex((i) => (i === null ? null : (i + 1) % visible.length));
      if (event.key === "ArrowLeft") setActiveIndex((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, visible.length]);

  useEffect(() => {
    if (!uploadOpen && activeIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [uploadOpen, activeIndex]);

  const active = activeIndex !== null ? visible[activeIndex] : null;

  const openUploadDrawer = () => {
    setActiveIndex(null);
    setUploadOpen(true);
  };

  return (
    <>
      <div className="soft-shadow w-full overflow-hidden rounded-2xl bg-paper ring-1 ring-ink/6">
        <div className="flex flex-col border-b border-line bg-cream/45 sm:flex-row sm:items-stretch">
          <div
            role="tablist"
            aria-label={t("title")}
            className="no-scrollbar flex flex-1 divide-x divide-line overflow-x-auto"
          >
            {filters.map((cat) => {
              const selected = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setFilter(cat);
                    setActiveIndex(null);
                  }}
                  className={cn(
                    "relative flex shrink-0 cursor-pointer items-center justify-center px-4 py-3.5 text-center transition-colors sm:flex-1 sm:px-3 sm:py-4",
                    selected ? "bg-paper text-ndop" : "text-muted hover:bg-paper/65 hover:text-ink",
                  )}
                >
                  {selected ? (
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2.5px] bg-ndop" />
                  ) : null}
                  <span className="whitespace-nowrap font-serif text-sm font-medium sm:text-base">
                    {t(`filters.${cat}`)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center justify-center border-t border-line px-4 py-2.5 sm:border-l sm:border-t-0 sm:py-0">
            <button
              type="button"
              onClick={openUploadDrawer}
              aria-expanded={uploadOpen}
              className={cn(primaryActionClass, "min-h-9 w-full px-4 text-xs sm:w-auto")}
            >
              {t("upload.cta")}
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {visible.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center sm:py-20">
              <span className="label-mono text-gold">{t("emptyLabel")}</span>
              <p className="max-w-md text-sm leading-relaxed text-zinc sm:text-[15px]">{t("emptyBody")}</p>
              <button
                type="button"
                onClick={openUploadDrawer}
                className={cn(primaryActionClass, "mt-2 min-h-10 px-5 text-[13px]")}
              >
                {t("upload.cta")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {visible.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    setUploadOpen(false);
                    setActiveIndex(idx);
                  }}
                  className="group relative aspect-[3/4] overflow-hidden rounded-xl bg-ecru text-left ring-1 ring-ink/8 transition-shadow hover:shadow-md"
                >
                  <Image
                    src={photo.url}
                    alt={photo.title ?? t(`filters.${photo.category}`)}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition-transform duration-500 ease-soft group-hover:scale-[1.04]"
                  />
                  {photo.title || photo.uploadedByName ? (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-midnight/85 via-midnight/35 to-transparent p-4 text-white">
                      {photo.title ? <p className="truncate text-sm font-medium">{photo.title}</p> : null}
                      {photo.uploadedByName ? (
                        <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-champagne/90">
                          {photo.uploadedByName}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {uploadOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("upload.title")}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <div
            aria-hidden
            onClick={() => setUploadOpen(false)}
            className="fixed inset-0 bg-midnight/40 backdrop-blur-[2px] animate-backdrop-in"
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl ring-1 ring-ink/10 animate-drawer-in">
            <GuestUploadForm onClose={() => setUploadOpen(false)} />
          </aside>
        </div>
      ) : null}

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title ?? t("title")}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/90 p-4 backdrop-blur-md animate-unfold"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="card-shadow flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-ndop text-white ring-1 ring-white/10 lg:max-w-4xl lg:flex-row"
          >
            <div className="relative aspect-[4/5] max-h-[72dvh] w-full bg-midnight lg:aspect-auto lg:min-h-[540px] lg:flex-1">
              <Image
                src={active.url}
                alt={active.title ?? t("title")}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-4 px-6 py-4 lg:w-72 lg:flex-col lg:items-start lg:justify-between lg:p-7">
              <div className="min-w-0 lg:flex lg:flex-col lg:gap-2">
                <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-champagne/80 lg:inline">
                  {t(`filters.${active.category}`)}
                </span>
                <p className="truncate font-serif text-xl font-medium lg:whitespace-normal lg:text-3xl">
                  {active.title ?? t(`filters.${active.category}`)}
                </p>
                {active.uploadedByName ? (
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-champagne/85">
                    {active.uploadedByName}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2 lg:w-full lg:justify-between">
                <button
                  type="button"
                  aria-label={t("prev")}
                  onClick={() => setActiveIndex((i) => (i === null ? null : (i - 1 + visible.length) % visible.length))}
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-paper ring-1 ring-white/25 transition-colors hover:bg-paper hover:text-ndop"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label={t("next")}
                  onClick={() => setActiveIndex((i) => (i === null ? null : (i + 1) % visible.length))}
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10 text-paper ring-1 ring-white/25 transition-colors hover:bg-paper hover:text-ndop"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="ml-1 inline-flex min-h-9 items-center justify-center rounded-md bg-paper px-4 text-xs font-medium text-ndop transition-colors hover:bg-champagne"
                >
                  {t("close")}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
