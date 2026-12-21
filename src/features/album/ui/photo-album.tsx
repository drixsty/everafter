"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { albumCategories, type AlbumCategory, type PublicAlbumPhoto } from "../domain/album-photo";
import { GuestUploadForm } from "./guest-upload-form";

const primaryActionClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-ink font-medium text-paper shadow-sm transition-colors hover:bg-cobalt disabled:pointer-events-none disabled:opacity-45";

const folderDotClass: Record<AlbumCategory, string> = {
  couple: "bg-cobalt",
  traditions: "bg-gold",
  details: "bg-sage",
  guests: "bg-ink",
};

/**
 * Galerie publique participative présentée en dossiers thématiques :
 * — Vue racine : 4 dossiers (Le couple, Traditions, Détails, Invités) avec aperçu des photos qui dépassent.
 * — Vue dossier : fil d'Ariane + grille de photos + tiroir de dépôt pré-catégorisé.
 */
export function PhotoAlbum({ photos }: { readonly photos: readonly PublicAlbumPhoto[] }) {
  const t = useTranslations("album");
  const tCommon = useTranslations("common");
  const [openFolder, setOpenFolder] = useState<AlbumCategory | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visible = openFolder ? photos.filter((photo) => photo.category === openFolder) : [];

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
      <div className="flex w-full flex-col gap-6">
        {/* Barre supérieure : fil d'Ariane / total + bouton Déposer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div key={openFolder ?? "root"} className="animate-rise">
            {openFolder ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpenFolder(null);
                    setActiveIndex(null);
                  }}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-paper px-4 text-xs font-medium text-ink shadow-sm ring-1 ring-ink/10 transition-colors hover:bg-ecru"
                >
                  <span aria-hidden>←</span>
                  <span>{tCommon("back")}</span>
                </button>
                <span aria-hidden className="text-muted">/</span>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <span aria-hidden className={cn("h-2 w-2 rounded-full", folderDotClass[openFolder])} />
                  <span>{t(`filters.${openFolder}`)}</span>
                  <span className="text-xs font-normal tabular-nums text-muted">({visible.length})</span>
                </span>
              </div>
            ) : (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
                <span>{t("filters.all")}</span>
                <span className="tabular-nums text-muted">· {photos.length}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={openUploadDrawer}
            aria-expanded={uploadOpen}
            className={cn(primaryActionClass, "min-h-10 px-5 text-xs")}
          >
            {t("upload.cta")}
          </button>
        </div>

        {/* Vue racine : grille des 4 dossiers thématiques */}
        {openFolder === null ? (
          <div key="folders-grid" className="grid grid-cols-2 gap-4 animate-rise sm:gap-5 lg:grid-cols-4">
            {albumCategories.map((cat, idx) => {
              const items = photos.filter((photo) => photo.category === cat);
              const previews = items.slice(0, 2);

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setOpenFolder(cat);
                    setActiveIndex(null);
                  }}
                  className="group relative flex cursor-pointer flex-col items-stretch pt-6 text-left focus-visible:outline-offset-4"
                >
                  {/* Onglet supérieur du dossier */}
                  <span
                    aria-hidden
                    className="absolute left-5 top-0 flex h-7 items-center rounded-t-xl border-x border-t border-ink/8 bg-ecru px-3.5 text-[10px] font-semibold tabular-nums text-zinc"
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  {/* Coque arrière du dossier */}
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 top-5 rounded-[24px] bg-ecru ring-1 ring-ink/8"
                  />

                  {/* Photos (ou feuillets vides) qui dépassent à l'ouverture */}
                  <span
                    aria-hidden
                    className="pointer-events-none relative mx-4 -mb-10 flex h-24 items-end justify-center sm:h-28"
                  >
                    {previews.length > 0 ? (
                      <>
                        {previews[1] ? (
                          <span className="absolute bottom-1 right-2 h-24 w-[62%] rotate-3 overflow-hidden rounded-2xl bg-paper shadow-md ring-1 ring-ink/8 transition-transform duration-300 ease-soft group-hover:-translate-y-2.5 group-hover:rotate-6">
                            <Image
                              src={previews[1].url}
                              alt=""
                              fill
                              unoptimized
                              sizes="160px"
                              className="object-cover"
                            />
                          </span>
                        ) : null}
                        <span className="absolute bottom-2 left-2 h-24 w-[68%] -rotate-2 overflow-hidden rounded-2xl bg-paper shadow-md ring-1 ring-ink/8 transition-transform duration-300 ease-soft group-hover:-translate-y-3 group-hover:-rotate-4">
                          <Image
                            src={previews[0].url}
                            alt=""
                            fill
                            unoptimized
                            sizes="180px"
                            className="object-cover"
                          />
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="absolute bottom-1 right-2 h-20 w-[64%] rotate-3 rounded-2xl bg-paper/75 shadow-sm ring-1 ring-ink/6 transition-transform duration-300 ease-soft group-hover:-translate-y-2 group-hover:rotate-5" />
                        <span className="absolute bottom-2 left-2 h-20 w-[68%] -rotate-2 rounded-2xl bg-paper shadow-sm ring-1 ring-ink/6 transition-transform duration-300 ease-soft group-hover:-translate-y-2.5 group-hover:-rotate-3" />
                      </>
                    )}
                  </span>

                  {/* Face avant du dossier */}
                  <span className="soft-shadow relative z-10 flex flex-col justify-between gap-4 rounded-[24px] bg-paper p-5 ring-1 ring-ink/8 transition-transform duration-300 ease-soft group-hover:translate-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("h-2.5 w-2.5 rounded-full", folderDotClass[cat])} />
                      <span className="text-[11px] font-medium tabular-nums text-muted">
                        {items.length}
                      </span>
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <h2 className="truncate text-base font-semibold tracking-[-0.02em] text-ink sm:text-lg">
                        {t(`filters.${cat}`)}
                      </h2>
                      <span
                        aria-hidden
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ecru text-xs text-ink transition-colors group-hover:bg-ink group-hover:text-paper"
                      >
                        →
                      </span>
                    </div>
                  </span>
                </button>
              );
            })}
          </div>
        ) : visible.length === 0 ? (
          /* Dossier ouvert vide, posé directement sur le fond */
          <div
            key={`empty-${openFolder}`}
            className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center animate-unfold sm:py-20"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-ecru px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-zinc">
              <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", folderDotClass[openFolder])} />
              <span>{t("emptyLabel")}</span>
            </span>
            <p className="max-w-md text-sm leading-relaxed text-zinc sm:text-[15px]">
              {t("emptyBody")}
            </p>
            <button
              type="button"
              onClick={openUploadDrawer}
              className={cn(primaryActionClass, "mt-2 min-h-10 px-5 text-xs")}
            >
              {t("upload.cta")}
            </button>
          </div>
        ) : (
          /* Contenu du dossier ouvert */
          <div
            key={`grid-${openFolder}`}
            className="grid grid-cols-2 gap-4 animate-unfold sm:grid-cols-3 lg:grid-cols-4"
          >
            {visible.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => {
                  setUploadOpen(false);
                  setActiveIndex(idx);
                }}
                className="group soft-shadow relative aspect-[3/4] cursor-pointer overflow-hidden rounded-[24px] bg-ecru text-left ring-1 ring-ink/6 transition-shadow hover:shadow-md"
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
                      <p className="truncate text-[10px] font-medium uppercase tracking-[0.1em] text-paper/80">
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

      {/* Tiroir latéral de dépôt photo */}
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
          <aside className="relative z-10 flex h-full w-full max-w-xl flex-col overflow-hidden bg-paper shadow-2xl ring-1 ring-ink/10 animate-drawer-in sm:m-3 sm:h-[calc(100dvh-1.5rem)] sm:rounded-[24px]">
            <GuestUploadForm
              onClose={() => setUploadOpen(false)}
              defaultCategory={openFolder ?? "guests"}
            />
          </aside>
        </div>
      ) : null}

      {/* Visionneuse plein écran */}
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
            className="card-shadow flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] bg-ink text-white ring-1 ring-white/10 lg:max-w-4xl lg:flex-row"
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
                <span className="hidden text-[10px] font-medium uppercase tracking-[0.12em] text-paper/65 lg:inline">
                  {t(`filters.${active.category}`)}
                </span>
                <p className="truncate text-xl font-bold tracking-[-0.025em] lg:whitespace-normal lg:text-2xl">
                  {active.title ?? t(`filters.${active.category}`)}
                </p>
                {active.uploadedByName ? (
                  <p className="text-[11px] font-medium text-paper/75">
                    {active.uploadedByName}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2 lg:w-full lg:justify-between">
                <button
                  type="button"
                  aria-label={t("prev")}
                  onClick={() => setActiveIndex((i) => (i === null ? null : (i - 1 + visible.length) % visible.length))}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-paper ring-1 ring-white/20 transition-colors hover:bg-paper hover:text-ink"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label={t("next")}
                  onClick={() => setActiveIndex((i) => (i === null ? null : (i + 1) % visible.length))}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-paper ring-1 ring-white/20 transition-colors hover:bg-paper hover:text-ink"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="ml-1 inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full bg-paper px-4 text-xs font-medium text-ink transition-colors hover:bg-ecru"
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
