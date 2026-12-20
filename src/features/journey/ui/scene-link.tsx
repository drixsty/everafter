"use client";

import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

type SceneLinkProps = ComponentProps<typeof Link> & {
  /** Sens du montage : avancer dans le film ou revenir en arrière. */
  readonly direction?: "forward" | "back";
};

/** Lien de navigation qui déclenche la transition de scène correspondante. */
export function SceneLink({ direction = "forward", ...rest }: SceneLinkProps) {
  return <Link transitionTypes={[direction === "forward" ? "scene-forward" : "scene-back"]} {...rest} />;
}
