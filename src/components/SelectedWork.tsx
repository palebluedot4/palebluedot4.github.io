import { useEffect, useRef, type RefObject } from "react";
import { resume, type CaseStudy } from "../content/resume.ts";
import { glyphs } from "../icons.tsx";
import { staggerStyle } from "../motion.ts";
import { useClickArea } from "../pointer.ts";
import { withCode } from "../text.tsx";
import { Section } from "./Section.tsx";
import { Card, Chips, FactDetail } from "./primitives.tsx";

const { selectedWork } = resume;

/**
 * An excerpt longer than this many characters is a phrase rather than a
 * figure, and is set a size smaller so it fits the card's side column.
 */
const longExcerpt = 24;

/**
 * What a case card shows of its study: the first problem, and the result
 * line that holds the study's excerpt. An excerpt no result line holds
 * fails the prerender, so the card never shows words the study does not.
 */
function cardFacts(study: CaseStudy) {
  const problem = study.facts.find((fact) => fact.kind === "problem");
  for (const fact of study.facts) {
    if (fact.kind !== "result") continue;
    const lines = typeof fact.detail === "string" ? [fact.detail] : fact.detail;
    const line = lines.find((candidate) => candidate.includes(study.excerpt));
    if (line) return { problem, result: fact, line };
  }
  throw new Error(`No result of "${study.id}" holds: ${study.excerpt}`);
}

/**
 * Opens `dialog` as a modal and holds the page still behind it; once it
 * closes, by any means, lets the page scroll again and calls `onClosed`.
 */
function openModal(dialog: HTMLDialogElement, onClosed: () => void) {
  if (dialog.open) return;
  const root = document.documentElement;
  const before = root.style.overflow;
  root.style.overflow = "hidden";
  dialog.addEventListener(
    "close",
    () => {
      root.style.overflow = before;
      onClosed();
    },
    { once: true },
  );
  dialog.showModal();
}

function CaseCard({
  study,
  index,
  button,
  onOpen,
}: {
  study: CaseStudy;
  index: number;
  button: RefObject<HTMLButtonElement | null>;
  onOpen: () => void;
}) {
  const card = useRef<HTMLElement>(null);
  useClickArea(card, button);
  const { problem, result, line } = cardFacts(study);
  const titleId = `${study.id}-title`;
  const openId = `${study.id}-open`;

  return (
    // Focused from code only, after a jump from a highlight.
    <Card
      ref={card}
      tone="gold"
      id={study.id}
      tabIndex={-1}
      className="case reveal"
      style={staggerStyle(index)}
      aria-labelledby={titleId}
    >
      <div className="case-main">
        <h3 id={titleId} className="case-title">
          {study.title}
        </h3>
        {problem && (
          <div className="case-problem">
            <p className="case-term">{problem.term}</p>
            <FactDetail detail={problem.detail} />
          </div>
        )}
        <Chips
          items={study.stack}
          label={selectedWork.stackLabel}
          className="case-stack"
        />
      </div>
      <div className="case-side">
        <div className="case-lead">
          <p className="case-term">{result.term}</p>
          <p
            className="case-figure"
            data-size={study.excerpt.length > longExcerpt ? "long" : undefined}
          >
            {withCode(study.excerpt)}
          </p>
          <p className="case-line">{withCode(line)}</p>
        </div>
        {/* Named by its text and the study's title together. */}
        <button
          ref={button}
          type="button"
          className="case-open"
          aria-haspopup="dialog"
          aria-labelledby={`${openId} ${titleId}`}
          onClick={onOpen}
        >
          <span id={openId}>{selectedWork.open}</span>
          {glyphs.arrow}
        </button>
      </div>
    </Card>
  );
}

/** The selectors of what can take focus inside the dialog. */
const focusable = "button, a[href]";

/**
 * The whole study, in a dialog that is always in the markup, closed, so the
 * prerender holds every fact: without JavaScript and in print, the
 * stylesheets show it under its card instead.
 */
function CaseDialog({
  study,
  ref,
}: {
  study: CaseStudy;
  ref: RefObject<HTMLDialogElement | null>;
}) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // A click on the backdrop lands on the dialog element itself, but so
    // does one on the dialog's own border or scrollbar: the backdrop is
    // where the dialog's box is not. Only a press that starts there too
    // closes it, so a text selection begun inside and let go outside does
    // not.
    const onBackdrop = (e: MouseEvent) => {
      if (e.target !== dialog) return false;
      const box = dialog.getBoundingClientRect();
      return (
        e.clientX < box.left ||
        e.clientX >= box.right ||
        e.clientY < box.top ||
        e.clientY >= box.bottom
      );
    };
    let pressedBackdrop = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedBackdrop = onBackdrop(e);
    };
    const onClick = (e: MouseEvent) => {
      if (pressedBackdrop && onBackdrop(e)) dialog.close();
      pressedBackdrop = false;
    };
    // The modal makes the page inert; this keeps Tab cycling inside the
    // dialog rather than leaving it for the browser's own controls.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = [...dialog.querySelectorAll<HTMLElement>(focusable)];
      const first = items[0];
      const last = items.at(-1);
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    // Print shows every study under its card, which an open modal would
    // cover.
    const onPrint = () => {
      if (dialog.open) dialog.close();
    };
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("click", onClick);
    dialog.addEventListener("keydown", onKey);
    window.addEventListener("beforeprint", onPrint);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("click", onClick);
      dialog.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeprint", onPrint);
    };
  }, [ref]);

  const titleId = `${study.id}-study-title`;
  return (
    <dialog
      ref={ref}
      id={`${study.id}-study`}
      className="dialog"
      aria-labelledby={titleId}
    >
      <div className="dialog-body">
        <header className="dialog-head">
          <h3 id={titleId} className="dialog-title">
            {study.title}
          </h3>
          <button
            type="button"
            className="close"
            aria-label={selectedWork.close}
            onClick={() => ref.current?.close()}
          >
            {glyphs.close}
          </button>
        </header>
        <dl className="facts">
          {study.facts.map((fact) => (
            <div key={fact.term} className={`fact is-${fact.kind}`}>
              <dt>
                <span className="fact-dot" aria-hidden="true" />
                {fact.term}
              </dt>
              <dd>
                <FactDetail detail={fact.detail} />
                {"note" in fact && <p className="note">{fact.note}</p>}
              </dd>
            </div>
          ))}
        </dl>
        <div className="dialog-stack">
          <h4>{selectedWork.stackLabel}</h4>
          <Chips items={study.stack} />
        </div>
      </div>
    </dialog>
  );
}

/** A case card and the dialog its button opens. */
function CaseStudyEntry({ study, index }: { study: CaseStudy; index: number }) {
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => {
    if (!dialog.current) return;
    // Focus goes back to the card's button when the dialog closes.
    openModal(dialog.current, () =>
      button.current?.focus({ preventScroll: true }),
    );
  };
  return (
    <>
      <CaseCard study={study} index={index} button={button} onOpen={open} />
      <CaseDialog study={study} ref={dialog} />
    </>
  );
}

/**
 * Three case cards, stacked, each followed by its study's dialog, which is
 * hidden until the card opens it.
 */
export function SelectedWork() {
  return (
    <Section id="selected-work" heading={selectedWork.heading}>
      <div className="cases">
        {selectedWork.items.map((study, i) => (
          <CaseStudyEntry key={study.id} study={study} index={i} />
        ))}
      </div>
    </Section>
  );
}
