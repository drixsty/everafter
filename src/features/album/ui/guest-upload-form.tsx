"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { uploadGuestPhotoAction, type UploadPhotoState } from "../actions/album-actions";
import {
  albumCategories,
  MAX_BATCH_PHOTOS,
  validatePhotoFile,
  type AlbumCategory,
} from "../domain/album-photo";

interface QueuedPhoto {
  readonly key: string;
  readonly file: File;
  readonly previewUrl: string;
}

const folderDotClass: Record<AlbumCategory, string> = {
  couple: "bg-cobalt",
  traditions: "bg-gold",
  details: "bg-sage",
  guests: "bg-ink",
};

const initialState: UploadPhotoState = { status: "idle" };

/**
 * Tiroir latéral de dépôt multi-photos au style studio épuré (Blobs) :
 * — Sélection multiple + glisser-déposer (jusqu'à 10 images).
 * — Grille d'aperçus avec retrait individuel avant envoi.
 * — Choix du dossier en pastilles interactives (pré-sélectionné).
 */
export function GuestUploadForm({
  onClose,
  defaultCategory = "guests",
}: {
  readonly onClose?: () => void;
  readonly defaultCategory?: AlbumCategory;
}) {
  const t = useTranslations("album.upload");
  const tFilters = useTranslations("album.filters");
  const [state, setState] = useState<UploadPhotoState>(initialState);
  const [pending, startTransition] = useTransition();
  const [queue, setQueue] = useState<readonly QueuedPhoto[]>([]);
  const [category, setCategory] = useState<AlbumCategory>(defaultCategory);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [dragging, setDragging] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const addFiles = (list: FileList | File[]) => {
    setClientError(null);
    setState(initialState);
    const incoming = Array.from(list);
    if (incoming.length === 0) return;

    setQueue((prev) => {
      const next = [...prev];
      for (const file of incoming) {
        if (next.length >= MAX_BATCH_PHOTOS) {
          setClientError(t("errors.tooMany"));
          break;
        }
        const err = validatePhotoFile(file);
        if (err) {
          setClientError(t(`errors.${err}`));
          continue;
        }
        const key = `${file.name}-${file.size}-${file.lastModified}`;
        if (next.some((item) => item.key === key)) continue;
        const previewUrl = URL.createObjectURL(file);
        urlsRef.current.push(previewUrl);
        next.push({ key, file, previewUrl });
      }
      return next;
    });
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) addFiles(event.target.files);
    event.target.value = "";
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files) addFiles(event.dataTransfer.files);
  };

  const removeItem = (key: string) => {
    setQueue((prev) => {
      const target = prev.find((item) => item.key === key);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        urlsRef.current = urlsRef.current.filter((u) => u !== target.previewUrl);
      }
      return prev.filter((item) => item.key !== key);
    });
    setClientError(null);
  };

  const clearQueue = () => {
    queue.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    urlsRef.current = [];
    setQueue([]);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (queue.length === 0) {
      setClientError(t("errors.required"));
      return;
    }
    setClientError(null);
    const formData = new FormData();
    for (const item of queue) formData.append("files", item.file);
    formData.set("title", title);
    formData.set("uploadedByName", author);
    formData.set("category", category);

    startTransition(async () => {
      const result = await uploadGuestPhotoAction(initialState, formData);
      setState(result);
      if (result.status === "success") clearQueue();
    });
  };

  const resetForMore = () => {
    setState(initialState);
    setClientError(null);
    setTitle("");
  };

  const header = (
    <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5 sm:px-7">
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-ecru px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-zinc">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
          <span>{t("eyebrow")}</span>
        </span>
        <h2 className="title-display text-2xl text-ink">{t("title")}</h2>
        <p className="text-xs leading-relaxed text-zinc">{t("hint")}</p>
      </div>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label={t("close")}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ecru text-sm text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          ×
        </button>
      ) : null}
    </div>
  );

  if (state.status === "success") {
    return (
      <div className="flex h-full flex-col">
        {header}
        <div
          role="status"
          className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center animate-rise sm:px-7"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage/12 text-xl text-sage">
            ✓
          </span>
          <p className="title-display text-2xl text-ink sm:text-3xl">
            {t("successTitle", { count: state.count ?? 1 })}
          </p>
          <p className="max-w-xs text-sm leading-relaxed text-zinc">{t("successBody")}</p>
          {state.failed ? (
            <p className="text-xs font-medium text-terre">
              {t("partialWarning", { failed: state.failed })}
            </p>
          ) : null}
        </div>
        <div className="flex items-center justify-end gap-2.5 border-t border-line bg-cream/60 px-6 py-4 sm:px-7">
          <button
            type="button"
            onClick={resetForMore}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-paper px-5 text-xs font-medium text-ink ring-1 ring-ink/12 transition-colors hover:bg-ecru"
          >
            {t("uploadMore")}
          </button>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-ink px-5 text-xs font-medium text-paper transition-colors hover:bg-cobalt"
            >
              {t("close")}
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col">
      {header}

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5 sm:px-7">
        {/* Zone de dépôt multiple (clic + glisser-déposer) */}
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "group relative flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed px-4 py-6 text-center transition-all duration-200",
            dragging
              ? "border-cobalt bg-ndop-soft/55"
              : "border-ink/18 bg-cream hover:border-cobalt/70 hover:bg-ndop-soft/30",
          )}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-lg font-medium text-ink shadow-sm ring-1 ring-ink/6 transition-colors group-hover:bg-cobalt group-hover:text-paper">
            +
          </span>
          <span className="text-sm font-semibold tracking-[-0.01em] text-ink">
            {queue.length > 0 ? t("addMore") : t("pickFile")}
          </span>
          <span className="text-[11px] text-muted">{t("formats")}</span>
          <input
            ref={inputRef}
            type="file"
            name="files"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={onFileChange}
            className="sr-only"
          />
        </label>

        {/* Aperçus des photos sélectionnées */}
        {queue.length > 0 ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc">
                {t("selectedCount", { count: queue.length })}
              </span>
              <span className="text-[11px] tabular-nums text-muted">
                {queue.length} / {MAX_BATCH_PHOTOS}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {queue.map((item) => (
                <div
                  key={item.key}
                  className="group/thumb relative aspect-square overflow-hidden rounded-xl bg-ecru ring-1 ring-ink/8 animate-rise"
                >
                  <Image
                    src={item.previewUrl}
                    alt={item.file.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    aria-label={t("remove")}
                    className="absolute right-1.5 top-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-ink/80 text-xs text-paper backdrop-blur-sm transition-colors hover:bg-terre"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Choix du dossier en pastilles interactives */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-ink">{t("category")}</span>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("category")}>
            {albumCategories.map((cat) => {
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "flex min-h-10 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-left text-xs font-medium transition-all",
                    selected
                      ? "bg-ink text-paper shadow-sm"
                      : "bg-cream text-ink ring-1 ring-ink/8 hover:bg-ecru",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "h-2 w-2 shrink-0 rounded-full",
                      selected ? "bg-paper" : folderDotClass[cat],
                    )}
                  />
                  <span className="truncate">{tFilters(cat)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Métadonnées optionnelles */}
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="guest-photo-title" className="text-xs font-semibold text-ink">
              {t("photoTitle")}
            </label>
            <input
              id="guest-photo-title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              className="min-h-10 rounded-xl border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors hover:border-ink/25 focus:border-cobalt focus:ring-2 focus:ring-cobalt/12"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="guest-photo-author" className="text-xs font-semibold text-ink">
              {t("author")}
            </label>
            <input
              id="guest-photo-author"
              name="uploadedByName"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              maxLength={80}
              className="min-h-10 rounded-xl border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors hover:border-ink/25 focus:border-cobalt focus:ring-2 focus:ring-cobalt/12"
            />
          </div>
        </div>

        {clientError ? (
          <p role="alert" className="text-xs font-medium text-terre">
            {clientError}
          </p>
        ) : null}

        {state.status === "error" ? (
          <p role="alert" className="text-xs font-medium text-terre">
            {t(`errors.${state.reason}`)}
          </p>
        ) : null}
      </div>

      {/* Pied fixe avec compteur et boutons pilules */}
      <div className="flex items-center justify-between gap-2.5 border-t border-line bg-cream/60 px-6 py-4 sm:px-7">
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-paper px-5 text-xs font-medium text-ink ring-1 ring-ink/12 transition-colors hover:bg-ecru"
          >
            {t("close")}
          </button>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={pending || queue.length === 0}
          className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-ink px-6 text-xs font-medium text-paper shadow-sm transition-colors hover:bg-cobalt disabled:pointer-events-none disabled:opacity-45"
        >
          {pending
            ? t("sending")
            : queue.length > 0
              ? t("submitCount", { count: queue.length })
              : t("submit")}
        </button>
      </div>
    </form>
  );
}
