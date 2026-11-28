import { useEffect, useRef, useState } from "react";
import { resume } from "../content/resume.ts";
import { glyphs } from "../icons.tsx";
import { staggerStyle, useMotionAllowed } from "../motion.ts";
import { goToEvidence } from "../scroll.ts";

const countDuration = 1500;
/** A count on load waits for the row to finish rising in. */
const loadCountDelay = 650;

/** The ids a highlight may point at: each case study's and group's. */
const evidenceIds = new Set<string>([
  ...resume.selectedWork.items.map((study) => study.id),
  ...resume.experience.roles.flatMap((role) =>
    role.groups.flatMap((group) => (group.id ? [group.id] : [])),
  ),
]);

/**
 * The id a highlight's link points at. One that names no case study or
 * group fails the prerender, so a highlight never links to nothing.
 */
function evidenceId(href: string): string {
  const id = href.slice(1);
  if (!href.startsWith("#") || !evidenceIds.has(id)) {
    throw new Error(`No case study or group has the highlight's ${href}`);
  }
  return id;
}

/**
 * Counts the first number in `text` up from zero each time `cycle` grows,
 * after `delay` ms; the rest stays as written. Before the first cycle, and
 * so in the prerender, it shows the copy as is; screen readers always get
 * the copy.
 */
function CountUp({
  text,
  cycle,
  delay,
  hold,
}: {
  text: string;
  cycle: number;
  delay: number;
  /** Shows zero, ready for the next count, while the row is out of view. */
  hold: boolean;
}) {
  const match = /\d[\d,]*/.exec(text);
  const digits = match?.[0] ?? "";
  const target = Number(digits.replaceAll(",", ""));
  // The latest frame of the count and the cycle it belongs to; a value of
  // null means that cycle's count has finished.
  const [frame, setFrame] = useState<{ cycle: number; value: number | null }>({
    cycle: 0,
    value: null,
  });

  useEffect(() => {
    if (cycle === 0 || !digits) return;
    let start = 0;
    let raf = 0;
    const tick = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / countDuration);
      const eased = 1 - Math.pow(1 - p, 3);
      setFrame({ cycle, value: p < 1 ? Math.round(target * eased) : null });
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [cycle, delay, digits, target]);

  if (!match) return text;
  // A cycle whose count has not started yet waits at zero.
  const value = frame.cycle === cycle ? frame.value : 0;
  const shown = hold
    ? "0"
    : value === null
      ? digits
      : digits.includes(",")
        ? value.toLocaleString("en-US")
        : String(value);

  return (
    <span className="count">
      <span className="visually-hidden">{text}</span>
      {/* The full text, invisible, holds the width while the figure counts. */}
      <span className="count-stack" aria-hidden="true">
        <span className="count-ghost">{text}</span>
        <span className="count-live">
          {text.slice(0, match.index)}
          {shown}
          {text.slice(match.index + digits.length)}
        </span>
      </span>
    </span>
  );
}

/** The four figures, each a link to its evidence further down. */
export function Highlights() {
  const list = useRef<HTMLUListElement>(null);
  const motion = useMotionAllowed();
  const [count, setCount] = useState({ cycle: 0, delay: 0 });
  const [away, setAway] = useState(false);

  // Counts once the row shows at all: on load if any of it is in view, and
  // otherwise when it first scrolls in, while the figures stay as written.
  // It counts again each time it comes back after leaving the viewport
  // entirely, and only then waits at zero, out of sight. Under reduced
  // motion it never counts.
  useEffect(() => {
    const el = list.current;
    if (!el || !motion) return;
    let armed = true;
    let atLoad = true;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const shown = entry.isIntersecting && entry.intersectionRatio > 0;
        if (shown && armed) {
          armed = false;
          setAway(false);
          // Read now: the updater runs later, once atLoad has moved on.
          const delay = atLoad ? loadCountDelay : 0;
          setCount((c) => ({ cycle: c.cycle + 1, delay }));
        } else if (!shown && !armed) {
          armed = true;
          setAway(true);
        }
        atLoad = false;
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [motion]);

  const { highlights } = resume;
  // Not a Section: the row sits in the hero, under a small label rather
  // than a section heading, and rises in with the hero instead of on scroll.
  return (
    <section
      id="highlights"
      className="highlights"
      aria-labelledby="highlights-heading"
    >
      <h2 id="highlights-heading" className="highlights-heading" tabIndex={-1}>
        {highlights.heading}
      </h2>
      <ul className="stats" ref={list}>
        {highlights.items.map((item, i) => {
          const target = evidenceId(item.href);
          return (
            <li key={item.figure} style={staggerStyle(i)}>
              <a
                className="card lit stat"
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  goToEvidence(target);
                }}
              >
                <span className="stat-figure">
                  <CountUp
                    text={item.figure}
                    cycle={count.cycle}
                    delay={count.delay}
                    hold={motion && away}
                  />
                </span>
                <span className="stat-label">{item.label}</span>
                {/* Overlaid on the corner, so it reserves no space. */}
                <span className="stat-more" aria-hidden="true">
                  {glyphs.cornerArrow}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
