import type { Sense } from "@w2d/core";
import type { Labels } from "#labels/labels.types.ts";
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
  const parts = SENSE_PARTS.map(({ id, row, content, fallback }) => {
    const html = content?.(sense, labels) ?? "";
    if (html !== "") {
      return `<div class="${row ?? `part-${id}`}" dir="auto">${html}</div>`;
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
