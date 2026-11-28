// The reader's motion preference, the one place the page reads it.
import { useSyncExternalStore, type CSSProperties } from "react";

let query: MediaQueryList | undefined;

/** The one reduced-motion query, made on first use, as it reads the window. */
const reducedMotion = () =>
  (query ??= window.matchMedia("(prefers-reduced-motion: reduce)"));

/** Whether the reader asks for reduced motion; reads the window. */
export const prefersReducedMotion = () => reducedMotion().matches;

/**
 * Calls `onChange` whenever the reader's motion preference changes; returns
 * the unsubscribe.
 */
export function onMotionPreferenceChange(onChange: () => void): () => void {
  const media = reducedMotion();
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Whether the page may animate: false in the prerender and while hydrating,
 * so both renders agree, then, from just after hydration, the reader's
 * preference.
 */
export function useMotionAllowed(): boolean {
  return useSyncExternalStore(
    onMotionPreferenceChange,
    () => !prefersReducedMotion(),
    () => false,
  );
}

/** The style that gives a block its place in a reveal's stagger. */
export function staggerStyle(index: number): CSSProperties {
  return { "--i": index } as CSSProperties;
}
