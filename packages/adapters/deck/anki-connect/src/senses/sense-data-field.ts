import { escapeHtml } from "#format/escape-html.ts";
import { readJsonField } from "#format/read-json-field.ts";
import { SenseData } from "./sense-data.schema.ts";

export function writeSenseData(data: SenseData): string {
  return escapeHtml(JSON.stringify(data));
}

/** `undefined` if there is no data or somebody changed it: then the note cannot be rebuilt. */
export function readSenseData(field: string): SenseData | undefined {
  return readJsonField(field, SenseData);
}
