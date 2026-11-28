// How the cards answer the pointer.
import { useEffect } from "react";

/** The lit cards at `el`, innermost first. */
function litCards(el: Element | null): HTMLElement[] {
  const cards: HTMLElement[] = [];
  let card = el?.closest<HTMLElement>(".lit") ?? null;
  while (card) {
    cards.push(card);
    card = card.parentElement?.closest<HTMLElement>(".lit") ?? null;
  }
  return cards;
}

/**
 * Makes each lit card's rim light follow the pointer, and returns the
 * function that stops it and puts every light out.
 */
function followPointer(): () => void {
  let frame = 0;
  /** The pointer's last place in the viewport; null when it is outside. */
  let pointer: { x: number; y: number } | null = null;
  /** What the pointer last moved over; null once the page has scrolled. */
  let over: Element | null = null;
  const update = () => {
    frame = 0;
    if (!pointer) return;
    const { x, y } = pointer;
    for (const card of litCards(over ?? document.elementFromPoint(x, y))) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${x - rect.left}px`);
      card.style.setProperty("--my", `${y - rect.top}px`);
    }
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const onMove = (e: PointerEvent) => {
    pointer = { x: e.clientX, y: e.clientY };
    over = e.target instanceof Element ? e.target : null;
    schedule();
  };
  const onOut = (e: PointerEvent) => {
    // Left the window.
    if (!e.relatedTarget) pointer = null;
  };
  const onScroll = () => {
    if (!pointer) return;
    over = null;
    schedule();
  };
  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerout", onOut, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerout", onOut);
    window.removeEventListener("scroll", onScroll);
    cancelAnimationFrame(frame);
    for (const card of document.querySelectorAll<HTMLElement>(".lit")) {
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    }
  };
}

/**
 * The light on a card's rim that follows the pointer, wherever the main
 * pointer can hover; a device that gains or loses a mouse while the page is
 * open gains or loses it too. Every lit card under the pointer tracks it,
 * the outer ones included, so an outer card's light picks up where it
 * should when the pointer leaves a card nested in it; the CSS shows only
 * the innermost one. When the page scrolls under a still pointer, the light
 * follows too, on whichever card is now under it.
 */
export function usePointerLight() {
  useEffect(() => {
    const hover = window.matchMedia("(hover: hover)");
    let stop: (() => void) | null = null;
    const sync = () => {
      if (hover.matches && !stop) stop = followPointer();
      else if (!hover.matches && stop) {
        stop();
        stop = null;
      }
    };
    sync();
    hover.addEventListener("change", sync);
    return () => {
      hover.removeEventListener("change", sync);
      stop?.();
    };
  }, []);
}

/**
 * Lets the whole of `area` act as `target` for the pointer, while `target`
 * stays the one tab stop for the keyboard. A click that ends a text
 * selection does nothing, so the text can still be copied.
 */
export function useClickArea(
  area: { current: HTMLElement | null },
  target: { current: HTMLElement | null },
) {
  useEffect(() => {
    const areaEl = area.current;
    if (!areaEl) return;
    const onClick = (e: MouseEvent) => {
      const targetEl = target.current;
      if (!targetEl || targetEl.contains(e.target as Node)) return;
      if (window.getSelection()?.toString()) return;
      targetEl.click();
    };
    areaEl.addEventListener("click", onClick);
    return () => areaEl.removeEventListener("click", onClick);
  }, [area, target]);
}
