import type { Sense } from "@w2d/core";
import type { Labels } from "#labels/labels.types.ts";
import type { SenseData } from "./sense-data.schema.ts";
import type { SensePart } from "./sense-part.types.ts";
import { SENSE_PARTS } from "./sense-parts.ts";

const PARTS: readonly SensePart[] = SENSE_PARTS;

/** All parts are written: the styles of the note type hide the ones that are turned off. */
export function buildSenses({ senses }: Pick<SenseData, "senses">, labels: Labels): string {
  return `<div class="senses">${senses.map((sense) => buildSense(sense, labels)).join("")}</div>`;
}

function buildSense(sense: Sense, labels: Labels): string {
  const parts = PARTS.map(({ id, content }) => {
    const html = content?.(sense, labels) ?? "";
    return html === "" ? "" : `<div class="part-${id}" dir="auto">${html}</div>`;
  });
  const classes = sense.definitionL1 === null ? "sense no-native" : "sense";
  // The number stands beside the body, so the body can order its parts.
  return `<div class="${classes}"><div class="sense-body">${parts.join("")}</div></div>`;
}
