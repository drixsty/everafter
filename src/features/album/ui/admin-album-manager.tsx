"use client";

import Image from "next/image";
import { useActionState, useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui/button";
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
        className="flex flex-col gap-4 rounded-xl border border-line bg-paper p-5 sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="font-serif text-2xl font-medium text-ink">{t("addTitle")}</h2>
          <span className="label-mono">{t("count", { count: photos.length })}</span>
        </div>

        <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_160px_auto] md:items-end">
          <label className="flex cursor-pointer flex-col gap-1">
            <span className="text-xs font-medium text-ink">{t("file")}</span>
            <span className="flex min-h-10 items-center truncate rounded-md border border-dashed border-line bg-cream/60 px-3 text-xs text-zinc hover:border-ink">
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

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink">{t("photoTitle")}</span>
            <input
              name="title"
              maxLength={120}
              className="min-h-10 rounded-md border border-line bg-paper px-3 text-sm outline-none focus:border-ink"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-ink">{t("category")}</span>
            <select
              name="category"
              defaultValue="couple"
              className="min-h-10 rounded-md border border-line bg-paper px-3 text-sm outline-none focus:border-ink"
            >
              {albumCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {tFilters(cat)}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-line bg-cream/50 px-3 text-xs font-medium text-ink">
            <input type="checkbox" name="visible" defaultChecked className="h-3.5 w-3.5 accent-ndop" />
            {t("visibleNow")}
          </label>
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

        <Button type="submit" variant="ndop" disabled={pending} className="self-start">
          {pending ? t("uploading") : t("add")}
        </Button>
      </form>

      {/* Modération des photos */}
      {photos.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-paper p-10 text-center text-sm text-muted">
          {t("empty")}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <li
              key={photo.id}
              className="flex flex-col overflow-hidden rounded-xl border border-line bg-paper"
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
                    "absolute left-2.5 top-2.5 rounded px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]",
                    photo.visible ? "bg-sage text-white" : "bg-ink/85 text-paper",
                  )}
                >
                  {photo.visible ? t("visible") : t("hidden")}
                </span>
                <span className="absolute right-2.5 top-2.5 rounded bg-paper/90 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-ink">
                  {photo.source === "admin" ? t("sourceAdmin") : t("sourceGuest")}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="flex flex-col gap-0.5">
                  <p className="truncate text-sm font-medium text-ink">
                    {photo.title ?? tFilters(photo.category)}
                  </p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    {tFilters(photo.category)}
                    {photo.uploadedByName ? ` · ${photo.uploadedByName}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2 border-t border-line pt-3">
                  <form action={togglePhotoVisibilityAction} className="flex-1">
                    <input type="hidden" name="id" value={photo.id} />
                    <input type="hidden" name="visible" value={String(!photo.visible)} />
                    <Button type="submit" variant={photo.visible ? "ghost" : "ndop"} className="w-full">
                      {photo.visible ? t("hide") : t("show")}
                    </Button>
                  </form>

                  <form action={deletePhotoAction}>
                    <input type="hidden" name="id" value={photo.id} />
                    <input type="hidden" name="storagePath" value={photo.storagePath} />
                    <Button
                      type="submit"
                      variant="ghost"
                      className="border-terre/30 text-terre hover:border-terre hover:bg-terre hover:text-white"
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
