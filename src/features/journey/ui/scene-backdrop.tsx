import Image from "next/image";
import { cn } from "@/shared/lib/cn";
import type { SceneKey } from "../domain/scenes";
import { sceneImage } from "./scene-color";

interface SceneBackdropProps {
  readonly sceneKey: SceneKey;
  readonly className?: string;
}

/**
 * Visuel de fond d'une carte ou d'une bannière : photographie du couple
 * ou motif ndop tissé (pour le chapitre Jeux, en attendant une photo dédiée).
 */
export function SceneBackdrop({ sceneKey, className }: SceneBackdropProps) {
  const src = sceneImage[sceneKey];

  if (src) {
    return (
      <Image
        src={src}
        alt=""
        aria-hidden
        fill
        sizes="(max-width: 768px) 80vw, 33vw"
        className={cn(
          "object-cover object-top transition-all duration-700 ease-soft",
          "group-hover:scale-[1.06] group-hover:brightness-[1.12]",
          className,
        )}
      />
    );
  }

  return (
    <div
      aria-hidden
      className={cn(
        "absolute inset-0 bg-gradient-to-br from-cobalt via-ndop to-midnight transition-all duration-700 ease-soft",
        "group-hover:scale-[1.04] group-hover:brightness-[1.16]",
        className,
      )}
    >
      <svg className="h-full w-full opacity-[0.18]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="everafter-ndop-tile" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M28 4 L52 28 L28 52 L4 28 Z" fill="none" stroke="#ffffff" strokeWidth="1.2" />
            <path d="M28 16 L40 28 L28 40 L16 28 Z" fill="none" stroke="#f0e2d8" strokeWidth="1" />
            <circle cx="28" cy="28" r="2.2" fill="#ffffff" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#everafter-ndop-tile)" />
      </svg>
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-champagne/20 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
    </div>
  );
}
