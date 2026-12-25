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
  const classes = ["sense"];
  const parts = PARTS.map(({ id, content, fallback }) => {
    const html = content?.(sense, labels) ?? "";
    if (html !== "") {
      return `<div class="part-${id}" dir="auto">${html}</div>`;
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
