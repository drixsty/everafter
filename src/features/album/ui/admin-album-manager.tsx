"use client";

import Image from "next/image";
import { useActionState, useId, useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
import { CheckField } from "@/shared/ui/form/check-field";
import {
  deletePhotoAction,
  togglePhotoVisibilityAction,
  uploadAdminPhotoAction,
  type UploadPhotoState,
} from "../actions/album-actions";
import { albumCategories, type AdminAlbumPhoto } from "../domain/album-photo";

const initialState: UploadPhotoState = { status: "idle" };

/** Console d'administration de la galerie : ajout direct, visibilité et suppression. */
export function AdminAlbumManager({ photos }: { readonly photos: readonly AdminAlbumPhoto[] }) {
  const t = useTranslations("admin.album");
  const tFilters = useTranslations("album.filters");
  const tErrors = useTranslations("album.upload.errors");
  const idPrefix = useId();
  const [state, formAction, pending] = useActionState(uploadAdminPhotoAction, initialState);
  const [fileName, setFileName] = useState<string | null>(null);

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFileName(event.target.files?.[0]?.name ?? null);
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Ajout direct par l'admin */}
      <form
        action={formAction}
        className="soft-shadow flex flex-col gap-5 rounded-[24px] bg-paper p-6 ring-1 ring-ink/8 sm:p-7"
      >
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 className="title-section text-xl text-ink">{t("addTitle")}</h2>
          <span className="rounded-full bg-ecru px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc">
            {t("count", { count: photos.length })}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-[1.2fr_1fr_180px] md:items-end">
          <label className="flex cursor-pointer flex-col gap-1.5">
            <span className="text-xs font-medium text-ink">{t("file")}</span>
            <span className="flex min-h-11 items-center truncate rounded-xl border border-dashed border-ink/20 bg-ecru/45 px-4 text-xs font-medium text-zinc transition-colors hover:border-cobalt hover:text-ink">
              {fileName ?? t("pickFile")}
            </span>
            <input
              type="file"
              name="file"
              accept="image/jpeg,image/png,image/webp"
              required
              onChange={onFileChange}
              className="sr-only"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink">{t("photoTitle")}</span>
            <input
              name="title"
              maxLength={120}
              className="min-h-11 rounded-xl border border-line bg-paper px-4 text-sm text-ink outline-none transition-colors hover:border-ink/25 focus:border-cobalt focus:ring-2 focus:ring-cobalt/12"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink">{t("category")}</span>
            <select
              name="category"
              defaultValue="couple"
              className="min-h-11 rounded-xl border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors hover:border-ink/25 focus:border-cobalt focus:ring-2 focus:ring-cobalt/12"
            >
              {albumCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {tFilters(cat)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <CheckField id={`${idPrefix}-visible`} name="visible" defaultChecked label={t("visibleNow")} />

          <Button type="submit" variant="ndop" disabled={pending} className="min-h-10 px-6">
            {pending ? t("uploading") : t("add")}
          </Button>
        </div>

        {state.status === "error" ? (
          <p role="alert" className="text-xs font-medium text-terre">
            {tErrors(state.reason)}
          </p>
        ) : null}
        {state.status === "success" ? (
          <p role="status" className="text-xs font-medium text-sage">
            {t("added")}
          </p>
        ) : null}
      </form>

      {/* Modération des photos */}
      {photos.length === 0 ? (
        <p className="rounded-[24px] border border-dashed border-line bg-paper/70 p-10 text-center text-sm text-muted">
          {t("empty")}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <li
              key={photo.id}
              className="soft-shadow flex flex-col overflow-hidden rounded-[24px] bg-paper ring-1 ring-ink/8"
            >
              <div className="relative aspect-[4/3] bg-ecru">
                <Image
                  src={photo.url}
                  alt={photo.title ?? tFilters(photo.category)}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className={cn("object-cover", !photo.visible && "opacity-55 grayscale")}
                />
                <span
                  className={cn(
                    "absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
                    photo.visible ? "bg-sage text-paper" : "bg-midnight/85 text-paper",
                  )}
                >
                  <span aria-hidden className={cn("h-1.5 w-1.5 rounded-full", photo.visible ? "bg-paper" : "bg-gold")} />
                  {photo.visible ? t("visible") : t("hidden")}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-paper/92 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink backdrop-blur-sm">
                  {photo.source === "admin" ? t("sourceAdmin") : t("sourceGuest")}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="flex flex-col gap-0.5">
                  <p className="truncate text-sm font-semibold text-ink">
                    {photo.title ?? tFilters(photo.category)}
                  </p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    {tFilters(photo.category)}
                    {photo.uploadedByName ? ` · ${photo.uploadedByName}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <form action={togglePhotoVisibilityAction} className="flex-1">
                    <input type="hidden" name="id" value={photo.id} />
                    <input type="hidden" name="visible" value={String(!photo.visible)} />
                    <Button type="submit" variant={photo.visible ? "ghost" : "ndop"} className="min-h-9 w-full text-xs">
                      {photo.visible ? t("hide") : t("show")}
                    </Button>
                  </form>

                  <form action={deletePhotoAction}>
                    <input type="hidden" name="id" value={photo.id} />
                    <input type="hidden" name="storagePath" value={photo.storagePath} />
                    <Button
                      type="submit"
                      variant="ghost"
                      className="min-h-9 border-terre/30 px-4 text-xs text-terre hover:border-terre hover:bg-terre hover:text-paper"
                    >
                      {t("delete")}
                    </Button>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
