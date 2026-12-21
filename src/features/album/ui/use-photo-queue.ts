"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_BATCH_PHOTOS, validatePhotoFile, type PhotoFileError } from "../domain/album-photo";

export interface QueuedPhoto {
  readonly key: string;
  readonly file: File;
  readonly previewUrl: string;
}

type QueueErrorCode = PhotoFileError | "tooMany" | null;

/** Gestion pure de la file de photos sélectionnées et du cycle de vie des URL d'aperçu. */
export function usePhotoQueue() {
  const [queue, setQueue] = useState<readonly QueuedPhoto[]>([]);
  const [errorCode, setErrorCode] = useState<QueueErrorCode>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const addFiles = (list: FileList | File[]) => {
    setErrorCode(null);
    const incoming = Array.from(list);
    if (incoming.length === 0) return;

    setQueue((prev) => {
      const next = [...prev];
      for (const file of incoming) {
        if (next.length >= MAX_BATCH_PHOTOS) {
          setErrorCode("tooMany");
          break;
        }
        const err = validatePhotoFile(file);
        if (err) {
          setErrorCode(err);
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

  const removeItem = (key: string) => {
    setQueue((prev) => {
      const target = prev.find((item) => item.key === key);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        urlsRef.current = urlsRef.current.filter((u) => u !== target.previewUrl);
      }
      return prev.filter((item) => item.key !== key);
    });
    setErrorCode(null);
  };

  const clearQueue = () => {
    queue.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    urlsRef.current = [];
    setQueue([]);
    setErrorCode(null);
  };

  return { queue, errorCode, setErrorCode, addFiles, removeItem, clearQueue };
}
