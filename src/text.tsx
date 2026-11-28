// How the copy's plain strings become markup. None of these change a word.
import type { ReactNode } from "react";

/** Splits text on backticks; an unpaired one fails the prerender. */
function codeParts(text: string): string[] {
  const parts = text.split("`");
  // An unpaired backtick would turn the rest of the line into code.
  if (parts.length % 2 === 0) {
    throw new Error(`Unpaired backtick in: ${text}`);
  }
  return parts;
}

/** Renders text between backticks as inline code. */
export function withCode(text: string): ReactNode[] {
  return codeParts(text).map((part, i) =>
    i % 2 === 1 ? <code key={i}>{part}</code> : part,
  );
}

/** As withCode, and also marks each of `names` where the text uses it. */
export function withNames(text: string, names: readonly string[]): ReactNode[] {
  const escaped = names.map((name) =>
    name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const pattern = new RegExp(`\\b(${escaped.join("|")})\\b`);
  return codeParts(text).flatMap((part, i) => {
    if (i % 2 === 1) return [<code key={i}>{part}</code>];
    if (!names.length) return [part];
    return part.split(pattern).map((bit, j) =>
      j % 2 === 1 ? (
        <span key={`${i}-${j}`} className="name-ref">
          {bit}
        </span>
      ) : (
        bit
      ),
    );
  });
}

/** Lets an address wrap only after a slash, never mid-word. */
export function breakAfterSlashes(text: string): ReactNode[] {
  return text
    .split("/")
    .flatMap((part, i, all) =>
      i < all.length - 1 ? [part, "/", <wbr key={i} />] : [part],
    );
}
