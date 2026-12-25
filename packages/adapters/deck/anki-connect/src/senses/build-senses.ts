import type { Sense } from "@w2d/core";
import type { Labels } from "#labels/labels.types.ts";
import { rowClass } from "./row-class.ts";
import type { SenseData } from "./sense-data.schema.ts";
import { SENSE_PARTS } from "./sense-parts.ts";

/** All parts are written: the styles of the note type hide the ones that are turned off. */
export function buildSenses({ senses }: Pick<SenseData, "senses">, labels: Labels): string {
  const isMixed = new Set(senses.map(({ partOfSpeech }) => partOfSpeech)).size > 1;
  const name = isMixed ? "senses mixed-pos" : "senses";
  return `<div class="${name}">${senses.map((sense) => buildSense(sense, labels)).join("")}</div>`;
}

function buildSense(sense: Sense, labels: Labels): string {
  const classes = ["sense"];
  const contents = new Map(
    SENSE_PARTS.map(({ id, content }) => [id, content?.(sense, labels) ?? ""]),
  );
  // Not the examples: their translation has no content here, each example opens its own.
  const openers = new Set<string>(
    SENSE_PARTS.flatMap(({ id, openedBy }) => (openedBy && contents.get(id) ? openedBy : [])),
  );
  const parts = SENSE_PARTS.map(({ id, fallback }) => {
    const html = contents.get(id);
    if (html) {
      const attributes = `class="${rowClass(id)}" dir="auto"`;
      return openers.has(id)
        ? `<details ${attributes}><summary>${html}</summary></details>`
        : `<div ${attributes}>${html}</div>`;
    }
    if (fallback) {
      classes.push(fallback.className);
    }
    return "";
  });
  // The number stands beside the body, so the body can order its parts.
  const body = `<div class="sense-body">${parts.join("")}</div>`;
  return `<div class="${classes.join(" ")}">${body}</div>`;
}
