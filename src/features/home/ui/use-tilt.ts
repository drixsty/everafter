"use client";

import { useCallback, type PointerEvent } from "react";

const MAX_DEG = 10;

/** Inclinaison 3D qui suit le pointeur (variables CSS --rx / --ry sur l'élément). */
export function useTilt() {
  const onPointerMove = useCallback((event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const target = event.currentTarget;
    const box = target.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    target.style.setProperty("--ry", `${(x * MAX_DEG * 2).toFixed(2)}deg`);
    target.style.setProperty("--rx", `${(-y * MAX_DEG * 2).toFixed(2)}deg`);
  }, []);

  const onPointerLeave = useCallback((event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  }, []);

  return { onPointerMove, onPointerLeave };
}
