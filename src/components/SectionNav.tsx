import { useEffect, useRef, useState } from "react";
import { resume } from "../content/resume.ts";
import {
  centerInList,
  currentSection,
  goToSection,
  goToTop,
  lockedSection,
  onLockChange,
  watchForTakeover,
} from "../scroll.ts";
import { sections, topId, type SectionId } from "../sections.ts";

/**
 * The scroll-spy, read from the layout on each frame the page scrolls: the
 * section a nav jump holds, or else the one under the activation line. Null
 * in the prerender, and above the highlights.
 */
function useScrollSpy() {
  const [active, setActive] = useState<SectionId | null>(null);
  useEffect(() => {
    let frame = 0;
    const pick = () => {
      frame = 0;
      setActive(lockedSection() ?? currentSection());
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(pick);
    };
    const unsubscribe = onLockChange(schedule);
    const unwatch = watchForTakeover();
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      unwatch();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return active;
}

/**
 * The section links as a pill fixed at the top, shown once the highlights
 * reach the activation line, or when the keyboard reaches it.
 */
export function SectionNav() {
  const active = useScrollSpy();
  const list = useRef<HTMLUListElement>(null);

  // On narrow screens the pill scrolls sideways: keep the current item in
  // view by scrolling the pill itself, never the page.
  useEffect(() => {
    const link = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (list.current && link?.parentElement) {
      centerInList(list.current, link.parentElement);
    }
  }, [active]);

  return (
    <nav
      className="nav"
      aria-label={resume.nav.label}
      data-shown={active !== null}
    >
      <ul ref={list}>
        <li className="nav-home-item">
          <a
            className="nav-home"
            href={`#${topId}`}
            onClick={(e) => {
              e.preventDefault();
              goToTop();
            }}
          >
            {resume.name}
          </a>
        </li>
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                goToSection(section.id);
              }}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
