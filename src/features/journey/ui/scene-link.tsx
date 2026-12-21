"use client";

import type { ComponentProps, MouseEvent, PointerEvent, FocusEvent } from "react";
import { useRsvpDrawer } from "@/features/rsvp/ui/rsvp-drawer";
import { Link } from "@/i18n/navigation";
import { cn } from "@/shared/lib/cn";

type SceneLinkProps = ComponentProps<typeof Link> & {
  /** Sens du montage : avancer dans le film ou revenir en arrière. */
  readonly direction?: "forward" | "back";
};

/**
 * Lien de navigation qui déclenche la transition de scène.
 * Pour "/rsvp" (qui n'a plus de page dédiée), rend un bouton qui ouvre directement la sidebar RSVP partagée.
 */
export function SceneLink({
  direction = "forward",
  href,
  onClick,
  onPointerEnter,
  onPointerMove,
  onFocus,
  onBlur,
  className,
  tabIndex,
  children,
  "aria-label": ariaLabel,
  "aria-current": ariaCurrent,
  ...rest
}: SceneLinkProps) {
  const { isOpen, open: openRsvp } = useRsvpDrawer();

  if (href === "/rsvp") {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        tabIndex={tabIndex}
        onClick={(event: MouseEvent<HTMLButtonElement>) => {
          (onClick as unknown as ((e: MouseEvent<HTMLButtonElement>) => void) | undefined)?.(event);
          if (!event.defaultPrevented) openRsvp();
        }}
        onPointerEnter={onPointerEnter as unknown as ((e: PointerEvent<HTMLButtonElement>) => void) | undefined}
        onPointerMove={onPointerMove as unknown as ((e: PointerEvent<HTMLButtonElement>) => void) | undefined}
        onFocus={onFocus as unknown as ((e: FocusEvent<HTMLButtonElement>) => void) | undefined}
        onBlur={onBlur as unknown as ((e: FocusEvent<HTMLButtonElement>) => void) | undefined}
        className={cn("cursor-pointer", className)}
      >
        {children}
      </button>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onFocus={onFocus}
      onBlur={onBlur}
      className={className}
      tabIndex={tabIndex}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      transitionTypes={[direction === "forward" ? "scene-forward" : "scene-back"]}
      {...rest}
    >
      {children}
    </Link>
  );
}
