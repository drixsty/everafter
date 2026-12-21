"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type DragEvent } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import { MAX_BATCH_PHOTOS } from "../domain/album-photo";
import type { QueuedPhoto } from "./use-photo-queue";

interface PhotoDropzoneProps {
  readonly queue: readonly QueuedPhoto[];
  readonly onAddFiles: (files: FileList | File[]) => void;
  readonly onRemove: (key: string) => void;
}

/** Zone de dépôt multiple (clic + glisser-déposer) et grille d'aperçus avec retrait individuel. */
export function PhotoDropzone({ queue, onAddFiles, onRemove }: PhotoDropzoneProps) {
  const t = useTranslations("album.upload");
  const [dragging, setDragging] = useState(false);

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) onAddFiles(event.target.files);
    event.target.value = "";
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files) onAddFiles(event.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-5">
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
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-paper text-lg font-medium text-ink shadow-sm ring-1 ring-ink/6 transition-colors group-hover:bg-cobalt group-hover:text-paper">
          +
        </span>
        <span className="text-sm font-semibold tracking-[-0.01em] text-ink">
          {queue.length > 0 ? t("addMore") : t("pickFile")}
        </span>
        <span className="text-[11px] text-muted">{t("formats")}</span>
        <input
          type="file"
          name="files"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={onFileChange}
          className="sr-only"
        />
      </label>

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
                className="group/thumb relative aspect-square overflow-hidden rounded-2xl bg-ecru ring-1 ring-ink/8 animate-rise"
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
                  onClick={() => onRemove(item.key)}
                  aria-label={t("remove")}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-ink/80 text-xs text-paper backdrop-blur-sm transition-colors hover:bg-terre"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
