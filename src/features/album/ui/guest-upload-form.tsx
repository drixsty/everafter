"use client";

import Image from "next/image";
import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { uploadGuestPhotoAction, type UploadPhotoState } from "../actions/album-actions";
import { albumCategories } from "../domain/album-photo";

const initialState: UploadPhotoState = { status: "idle" };

const primaryBtnClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-ndop px-5 text-[13px] font-medium text-paper shadow-sm transition-colors hover:bg-cobalt disabled:pointer-events-none disabled:opacity-45";
const secondaryBtnClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-paper px-5 text-[13px] font-medium text-ink ring-1 ring-ink/15 transition-colors hover:bg-cream hover:ring-ink/25";
const headerCloseClass =
  "inline-flex min-h-9 shrink-0 items-center justify-center rounded-md bg-paper px-3.5 text-xs font-medium text-ink ring-1 ring-ink/15 transition-colors hover:bg-cream hover:ring-ink/25";

/** Formulaire mobile-first de dépôt photo dans le tiroir latéral, avec aperçu avant envoi. */
export function GuestUploadForm({ onClose }: { readonly onClose?: () => void }) {
  const t = useTranslations("album.upload");
  const tFilters = useTranslations("album.filters");
  const [state, formAction, pending] = useActionState(uploadGuestPhotoAction, initialState);
  const [fileName, setFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!file) {
      setFileName(null);
      setPreviewUrl(null);
      return;
    }
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  };

  if (state.status === "success") {
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5 sm:px-7">
          <div className="min-w-0">
            <h2 className="title-display text-2xl text-ndop sm:text-3xl">{t("title")}</h2>
          </div>
          {onClose ? (
            <button type="button" onClick={onClose} className={headerCloseClass}>
              {t("close")}
            </button>
          ) : null}
        </div>
        <div role="status" className="flex flex-1 flex-col justify-center gap-3 px-6 py-10 sm:px-7 animate-rise">
          <span className="h-2 w-2 rounded-full bg-sage" aria-hidden />
          <p className="title-display text-3xl text-sage">{t("successTitle")}</p>
          <p className="text-sm leading-relaxed text-zinc">{t("successBody")}</p>
        </div>
        {onClose ? (
          <div className="flex justify-end border-t border-line bg-cream/35 px-6 py-4 sm:px-7">
            <button type="button" onClick={onClose} className={`${primaryBtnClass} w-full sm:w-auto`}>
              {t("close")}
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <form action={formAction} className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5 sm:px-7">
        <div className="min-w-0">
          <h2 className="title-display text-2xl text-ndop sm:text-3xl">{t("title")}</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">{t("hint")}</p>
        </div>
        {onClose ? (
          <button type="button" onClick={onClose} className={headerCloseClass}>
            {t("close")}
          </button>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5 sm:px-7">
        <label className="group relative flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-dashed border-ink/20 bg-cream/45 px-4 py-8 text-center transition-colors duration-250 ease-soft hover:border-ndop/50 hover:bg-champagne/25">
          {previewUrl ? (
            <div className="relative mb-1 h-44 w-36 overflow-hidden rounded-md shadow-sm ring-1 ring-ink/10">
              <Image src={previewUrl} alt="" fill unoptimized className="object-cover" />
            </div>
          ) : null}
          <span className="text-sm font-medium text-ink">{fileName ?? t("pickFile")}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">{t("formats")}</span>
          <input
            type="file"
            name="file"
            accept="image/jpeg,image/png,image/webp"
            required
            onChange={onFileChange}
            className="sr-only"
          />
        </label>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="guest-photo-title" className="text-xs font-medium text-ink">
              {t("photoTitle")}
            </label>
            <input
              id="guest-photo-title"
              name="title"
              maxLength={120}
              className="min-h-10 rounded-md border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors hover:border-ink/35 focus:border-ink"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="guest-photo-author" className="text-xs font-medium text-ink">
              {t("author")}
            </label>
            <input
              id="guest-photo-author"
              name="uploadedByName"
              maxLength={80}
              className="min-h-10 rounded-md border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors hover:border-ink/35 focus:border-ink"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="guest-photo-category" className="text-xs font-medium text-ink">
              {t("category")}
            </label>
            <select
              id="guest-photo-category"
              name="category"
              defaultValue="guests"
              className="min-h-10 rounded-md border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors hover:border-ink/35 focus:border-ink"
            >
              {albumCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {tFilters(cat)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {state.status === "error" ? (
          <p role="alert" className="text-xs font-medium text-terre">
            {t(`errors.${state.reason}`)}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-cream/35 px-6 py-4 sm:px-7">
        {onClose ? (
          <button type="button" onClick={onClose} className={secondaryBtnClass}>
            {t("close")}
          </button>
        ) : null}
        <button type="submit" disabled={pending} className={primaryBtnClass}>
          {pending ? t("sending") : t("submit")}
        </button>
      </div>
    </form>
  );
}
