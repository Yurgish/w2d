import type { Accent } from "@w2d/core";
import { DomUtils } from "htmlparser2";
import { ACCENT_REGIONS } from "./accent-regions.ts";
import { childElements, hasClass } from "./html-element.ts";
import type { HtmlElement } from "./html-element.types.ts";

/** Reads the accent that a line or an audio player is marked with. */
export function readAccent(line: HtmlElement): Accent | null {
  const marks = collectMarks(line);
  const accent = marks.find((mark) => hasClass(mark, "usage-label-accent"));
  if (accent) {
    return toAccent(accent);
  }

  // Some templates put the accent into a plain note, where it can also be "rare" or "stressed".
  const note = marks.map(toAccent).find(({ regions }) => regions.length > 0);
  return note ?? null;
}

/** Nested lists have marks of their own. */
function collectMarks(element: HtmlElement): HtmlElement[] {
  return childElements(element).flatMap((child) => {
    if (hasClass(child, "usage-label-accent") || hasClass(child, "qualifier-content")) {
      const [inner] = collectMarks(child);
      return [inner ?? child];
    }
    const isNested = ["ul", "ol", "dl", "table"].includes(child.name);
    return isNested && !hasClass(element, "audiotable") ? [] : collectMarks(child);
  });
}

function toAccent(mark: HtmlElement): Accent {
  const label = DomUtils.textContent(mark)
    .trim()
    .replace(/^\((.*)\)$/u, "$1");
  const names = label.split(/[,()]/u).map((name) => name.trim());
  return { label, regions: names.flatMap((name) => ACCENT_REGIONS[name] ?? []) };
}
