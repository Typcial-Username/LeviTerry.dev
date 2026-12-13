import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import styles from "../../../styles/About.module.css";

import { getAboutData } from "../../../lib/about-data";

export const metadata: Metadata = { title: "About | Levi Terry" };
/** Same schedule as PORTFOLIO_REVALIDATE (segment config must be a literal). */
export const revalidate = 3600;

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** One coloured piece of a line. `href` makes the string's contents a link. */
type Token = { text: string; color?: string; href?: string; label?: string };
type Line = Token[];
/** String values (project titles) that should link somewhere on the site. */
type Links = ReadonlyMap<string, string>;

const INDENT = 2;
/** Arrays stay on one line unless an item is longer than this. */
const INLINE_ITEM_MAX = 50;

const color = {
  bracket: "var(--clr-json-bracket)",
  array: "var(--clr-json-array)",
  key: "var(--clr-json-key)",
} as const;

function valueToken(value: Exclude<Json, object> | null, links: Links): Token {
  if (typeof value === "string") {
    return {
      text: JSON.stringify(value),
      color: "var(--clr-json-string)",
      href: value.startsWith("http") ? value : links.get(value),
      label: value,
    };
  }
  if (typeof value === "number") {
    return { text: String(value), color: "var(--clr-json-number)" };
  }
  if (typeof value === "boolean") {
    return { text: String(value), color: "var(--clr-json-boolean)" };
  }
  return { text: "null", color: color.bracket };
}

/**
 * Appends `value` to `out` as pretty-printed lines. `head` starts the first
 * line (indentation, and the key if there is one); `tail` ends the last
 * (a comma, if one follows). `indent` is the depth of the line the value
 * starts on, so the closing bracket lines up with it.
 */
function emit(
  value: Json,
  indent: number,
  head: Line,
  tail: Line,
  out: Line[],
  links: Links
) {
  const pad = (n: number): Token => ({ text: " ".repeat(n) });

  if (Array.isArray(value)) {
    const inline = value.every(
      (item) =>
        (item === null || typeof item !== "object") &&
        String(item).length <= INLINE_ITEM_MAX
    );

    if (inline) {
      const items = value.flatMap((item, i) => [
        valueToken(item as Exclude<Json, object>, links),
        ...(i < value.length - 1 ? [{ text: ", " }] : []),
      ]);
      out.push([
        ...head,
        { text: "[", color: color.array },
        ...items,
        { text: "]", color: color.array },
        ...tail,
      ]);
      return;
    }

    out.push([...head, { text: "[", color: color.array }]);
    value.forEach((item, i) =>
      emit(
        item,
        indent + INDENT,
        [pad(indent + INDENT)],
        i < value.length - 1 ? [{ text: "," }] : [],
        out,
        links
      )
    );
    out.push([pad(indent), { text: "]", color: color.array }, ...tail]);
    return;
  }

  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value);
    out.push([...head, { text: "{", color: color.bracket }]);
    keys.forEach((key, i) =>
      emit(
        value[key],
        indent + INDENT,
        [
          pad(indent + INDENT),
          { text: JSON.stringify(key), color: color.key },
          { text: ": " },
        ],
        i < keys.length - 1 ? [{ text: "," }] : [],
        out,
        links
      )
    );
    out.push([pad(indent), { text: "}", color: color.bracket }, ...tail]);
    return;
  }

  out.push([...head, valueToken(value, links), ...tail]);
}

function renderToken(token: Token, i: number): ReactNode {
  if (token.href) {
    // Keep the quotes outside the link, as an editor would show them.
    const external = /^https?:/.test(token.href);
    return (
      <span key={i} style={{ color: token.color }}>
        &quot;
        {external ?
          <a href={token.href} target="_blank" rel="noopener noreferrer">
            {token.label}
          </a>
        : <Link href={token.href}>{token.label}</Link>}
        &quot;
      </span>
    );
  }
  return (
    <span key={i} style={{ color: token.color }}>
      {token.text}
    </span>
  );
}

export default async function About() {
  const { data, links } = await getAboutData();
  const lines: Line[] = [];
  emit(data as Json, 0, [], [], lines, links);

  // Gutter width in characters: wide enough for the biggest line number.
  const gutter = `${String(lines.length).length}ch`;

  return (
    <ol
      className={styles.editor}
      style={{ "--gutter": gutter } as CSSProperties}
      aria-label="about.json"
    >
      {lines.map((line, n) => {
        // Leading spaces become padding, so a wrapped line keeps its indent.
        const indent = /^ +$/.test(line[0]?.text ?? "") ? line[0].text.length : 0;
        const tokens = indent ? line.slice(1) : line;
        return (
          <li key={n} className={styles.line}>
            <span className={styles.lineNumber} aria-hidden="true">
              {n + 1}
            </span>
            <code
              className={styles.lineText}
              style={{ "--indent": `${indent}ch` } as CSSProperties}
            >
              {tokens.map(renderToken)}
            </code>
          </li>
        );
      })}
    </ol>
  );
}
