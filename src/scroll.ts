// The in-page jumps and the scroll-spy's rules. Everything here reads the
// window, so it runs only in event handlers and effects, never in a render.
import { prefersReducedMotion } from "./motion.ts";
import { sections, type SectionId } from "./sections.ts";

const scrollBehavior = (): ScrollBehavior =>
  prefersReducedMotion() ? "auto" : "smooth";

/** The bottom edge of the fixed nav pill, in viewport pixels. */
function navBottom(): number {
  const nav = document.querySelector<HTMLElement>(".nav");
  return nav ? nav.offsetTop + nav.offsetHeight : 0;
}

/**
 * Where a jump puts a target's top: just below the nav pill. The stylesheet
 * sets it once, as the root's scroll-padding-top, which also keeps anchor
 * jumps and keyboard focus clear of the pill.
 */
const navSpace = () =>
  parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

/**
 * The scroll-spy's activation line, in viewport pixels: the current section
 * is the last one whose top is above it.
 *
 * It rests a quarter of the viewport below the nav. Over the last viewport
 * of scrolling it slides down to the bottom of the viewport, which it
 * reaches when the page is fully scrolled. In page terms the line still only
 * moves down as the page does, so it crosses every section's top in order,
 * and the last sections, which can never scroll up to the resting line,
 * still become current without padding the page.
 */
function activationLine(): number {
  const vh = window.innerHeight;
  const base = navBottom() + 0.25 * vh;
  const left =
    document.documentElement.scrollHeight - vh - Math.max(0, window.scrollY);
  if (left >= vh) return base;
  const t = 1 - Math.max(0, left) / vh;
  return base + (vh - base) * t;
}

/** The section the activation line is in, or null above the first. */
export function currentSection(): SectionId | null {
  const line = activationLine();
  let current: SectionId | null = null;
  for (const { id } of sections) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) current = id;
  }
  return current;
}

/**
 * Calls `done` once the page has stopped scrolling, with where it came to
 * rest, or after 2 s, with null, unless `live` turns false first, in which
 * case it stops watching. Each frame's position goes to `moved` first.
 */
function whenScrollSettles(
  live: () => boolean,
  moved: (y: number) => void,
  done: (rest: number | null) => void,
) {
  let last = window.scrollY;
  let still = 0;
  const started = performance.now();
  const tick = () => {
    if (!live()) return;
    const y = window.scrollY;
    moved(y);
    if (!live()) return;
    still = Math.abs(y - last) < 0.5 ? still + 1 : 0;
    last = y;
    if (still >= 6) done(y);
    else if (performance.now() - started > 2000) done(null);
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * An element's top as it will be once its reveal has finished: its current
 * top less the `translate` the reveal still applies to it or an ancestor.
 */
function restingTop(el: HTMLElement): number {
  let shift = 0;
  for (let n: HTMLElement | null = el; n; n = n.parentElement) {
    const t = getComputedStyle(n).translate;
    if (t && t !== "none") shift += parseFloat(t.split(" ")[1] ?? "0") || 0;
  }
  return el.getBoundingClientRect().top - shift;
}

/*
 * Each jump takes a number. A newer jump, or the reader taking over the
 * scroll, moves the count on, which cancels whatever the jump still had to
 * do once it settled: its correction, its hold's resting place, its pulse.
 */
let jump = 0;

/** Ends the running jump, if any, without moving the page. */
const cancelJump = () => {
  jump += 1;
};

/**
 * How far, in pixels, the page may stray from a jump's path before the
 * move is taken for the reader's: more than rounding, less than a scroll.
 */
const slack = 4;

/**
 * Scrolls so `el` sits just below the nav pill, then calls `then`, unless
 * a newer jump or the reader has taken over by the time it settles.
 *
 * Not every takeover sends an event to watch for: a drag on an overlay
 * scrollbar sends none in some browsers, and lies inside the root's client
 * box in all of them. But a jump only ever moves the page from where it
 * was toward where it aims, and comes to rest there, so a move off that
 * path, or a rest short of its end, is the reader's, and ends the jump.
 */
function scrollToElement(el: HTMLElement, then?: () => void) {
  cancelJump();
  const token = jump;
  const live = () => token === jump;
  const root = document.documentElement;
  const from = window.scrollY;
  const most = root.scrollHeight - root.clientHeight;
  const to = Math.max(0, Math.min(most, restingTop(el) + from - navSpace()));
  window.scrollTo({ top: to, behavior: scrollBehavior() });
  const low = Math.min(from, to) - slack;
  const high = Math.max(from, to) + slack;
  whenScrollSettles(
    live,
    (y) => {
      if (y < low || y > high) releaseLock();
    },
    (rest) => {
      if (rest !== null && Math.abs(rest - to) > slack) {
        releaseLock();
        return;
      }
      // A reveal still running can leave the target a few pixels off; one
      // quiet correction puts it exactly under the nav.
      const off = el.getBoundingClientRect().top - navSpace();
      if (Math.abs(off) > 2) window.scrollBy({ top: off, behavior: "auto" });
      then?.();
    },
  );
}

/*
 * The nav item just clicked is held as the current one while the smooth
 * scroll to it runs, so the pill does not flicker through the sections in
 * between, and then until the reader scrolls on. Near the bottom a jump can
 * stop short of its target, where the line alone would name the section
 * below it.
 */
let lock: SectionId | null = null;
/** Where the jump to `lock` came to rest; null while it is running. */
let lockY: number | null = null;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

/** Calls `listener` whenever the nav lock changes; returns the unsubscribe. */
export function onLockChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The section the nav holds as current, if a jump's hold is on. */
export function lockedSection(): SectionId | null {
  // Pinned until the page moves away from where the jump landed.
  if (lock && lockY !== null && Math.abs(window.scrollY - lockY) > 2) {
    releaseLock();
  }
  return lock;
}

/**
 * Ends a jump: its hold on the nav, and whatever it still had to do once
 * it settled.
 */
export function releaseLock() {
  cancelJump();
  if (!lock) return;
  lock = null;
  lockY = null;
  notify();
}

/** Keys that scroll the page. */
const scrollKeys = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

/**
 * Whether a press is on the page's own scrollbar: one that takes room
 * lies past the root's client box, and the root itself is the target.
 */
function onScrollbar(e: PointerEvent): boolean {
  const root = document.documentElement;
  return (
    e.target === root ||
    e.clientX >= root.clientWidth ||
    e.clientY >= root.clientHeight
  );
}

/**
 * Ends a jump's hold and cancels what it still had to do the moment the
 * reader takes over the scroll, even mid-flight, and at the very bottom,
 * where a wheel moves nothing: the wheel, a touch, a key that scrolls, or
 * a press on the scrollbar. Returns the function that stops watching. A
 * takeover with no event to show for it, such as a drag on an overlay
 * scrollbar, the jump finds for itself, by where the page goes.
 */
export function watchForTakeover(): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (scrollKeys.has(e.key)) releaseLock();
  };
  const onPointer = (e: PointerEvent) => {
    if (onScrollbar(e)) releaseLock();
  };
  const passive = { passive: true };
  window.addEventListener("wheel", releaseLock, passive);
  window.addEventListener("touchmove", releaseLock, passive);
  window.addEventListener("keydown", onKey);
  window.addEventListener("pointerdown", onPointer, passive);
  return () => {
    window.removeEventListener("wheel", releaseLock);
    window.removeEventListener("touchmove", releaseLock);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("pointerdown", onPointer);
  };
}

/** Scrolls to a section and moves focus to its heading. */
export function goToSection(id: SectionId) {
  const target = document.getElementById(id);
  if (!target) return;
  lock = id;
  lockY = null;
  notify();
  scrollToElement(target, () => {
    if (lock === id) lockY = window.scrollY;
    notify();
  });
  target.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
}

/** Scrolls to the top and moves focus to the name. */
export function goToTop() {
  releaseLock();
  window.scrollTo({ top: 0, behavior: scrollBehavior() });
  document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
}

/** Scrolls to the evidence behind a highlight, then makes it glow once. */
export function goToEvidence(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  releaseLock();
  target.focus({ preventScroll: true });
  scrollToElement(target, () => {
    if (prefersReducedMotion()) return;
    target.classList.remove("pulse");
    // Reading the size restarts the animation if it is already running.
    void target.offsetWidth;
    target.classList.add("pulse");
    window.setTimeout(() => target.classList.remove("pulse"), 1300);
  });
}

/** Scrolls a horizontally scrolling list so `item` is centered in it. */
export function centerInList(list: HTMLElement, item: HTMLElement) {
  if (list.scrollWidth <= list.clientWidth) return;
  // From the layout rather than offsetLeft, whose offsetParent is the
  // fixed nav around the list, not the list.
  const listBox = list.getBoundingClientRect();
  const itemBox = item.getBoundingClientRect();
  const start = itemBox.left - listBox.left - list.clientLeft + list.scrollLeft;
  const left = start - (list.clientWidth - itemBox.width) / 2;
  list.scrollTo({ left, behavior: scrollBehavior() });
}
