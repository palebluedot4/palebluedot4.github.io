import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { SectionId } from "../sections.ts";

/**
 * Hides the section's `.reveal` blocks until it scrolls into view, through a
 * data-seen attribute that React does not render: the prerender has none, so
 * the page shows whole without JavaScript, and hydration has nothing to
 * match. Set before the first paint after hydration, so a section already on
 * screen never blinks out.
 *
 * Any part of the section in view reveals it, as a share of its height
 * would never come into view where the section is many viewports tall, as
 * at 400% zoom. So does focus inside it: a jump focuses its target before
 * it lands there, and Tab can reach a block not yet scrolled to.
 */
function useReveal(ref: { current: HTMLElement | null }) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight) {
      el.dataset.seen = "true";
      return;
    }
    el.dataset.seen = "false";
    const reveal = () => {
      el.dataset.seen = "true";
      stop();
    };
    // Once the section is a little way above the bottom edge, so the
    // fade-up is seen rather than played out of sight.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    const stop = () => {
      io.disconnect();
      el.removeEventListener("focusin", reveal);
    };
    io.observe(el);
    el.addEventListener("focusin", reveal);
    return stop;
  }, [ref]);
}

/** A section with its centered heading; its `.reveal` blocks fade up once. */
export function Section({
  id,
  heading,
  children,
  className,
}: {
  id: SectionId;
  heading: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section
      id={id}
      ref={ref}
      className={className ? `section ${className}` : "section"}
      aria-labelledby={`${id}-heading`}
    >
      {/* Takes focus from code only, after a jump from the nav. */}
      <h2 id={`${id}-heading`} className="heading" tabIndex={-1}>
        <span>{heading}</span>
      </h2>
      {children}
    </section>
  );
}
