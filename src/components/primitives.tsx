// The small pieces of markup the sections are built from.
import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { Fact, Period } from "../content/resume.ts";
import { withCode } from "../text.tsx";

/** The classes of each tone: a gold outer card, or a purple nested panel. */
const toneClasses = {
  gold: "card lit gold",
  purple: "panel lit purple",
} as const;

/**
 * A card with its gradient frame and pointer light: gold for an outer card,
 * purple for a panel nested in one. `className` adds the block's own
 * classes after the tone's.
 */
export function Card({
  tone,
  as: Element = "article",
  className,
  ref,
  children,
  ...attributes
}: {
  tone: keyof typeof toneClasses;
  as?: "article" | "section" | "li";
  className: string;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLElement>, "className" | "children">) {
  return (
    <Element
      // Every allowed element is an HTMLElement; the union of their own ref
      // types is narrower than TypeScript can check here.
      ref={ref as Ref<never>}
      className={`${toneClasses[tone]} ${className}`}
      {...attributes}
    >
      <span className="frame" aria-hidden="true" />
      {children}
    </Element>
  );
}

export function PeriodText({ period }: { period: Period }) {
  return period.map((part, i) =>
    typeof part === "string" ? (
      part
    ) : (
      <time key={i} dateTime={part.datetime}>
        {part.text}
      </time>
    ),
  );
}

export function FactDetail({ detail }: { detail: Fact["detail"] }) {
  if (typeof detail === "string") return <p>{withCode(detail)}</p>;
  return (
    <ul>
      {detail.map((line, i) => (
        <li key={i}>{withCode(line)}</li>
      ))}
    </ul>
  );
}

/** A list of short items, such as a stack. */
export function Chips({
  items,
  label,
  className = "",
}: {
  items: readonly string[];
  label?: string;
  className?: string;
}) {
  return (
    <ul className={`chips ${className}`.trim()} aria-label={label}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
