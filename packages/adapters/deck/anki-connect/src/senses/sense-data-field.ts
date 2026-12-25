import { escapeHtml, unescapeHtml } from "#format/escape-html.ts";
import { SenseData } from "./sense-data.schema.ts";

/** Takes a whole analysis too: what does not belong here is dropped. */
export function writeSenseData(data: SenseData): string {
  return escapeHtml(JSON.stringify(SenseData.parse(data)));
}

/** `undefined` if there is no data or somebody changed it: then the note cannot be rebuilt. */
export function readSenseData(field: string): SenseData | undefined {
  try {
    return SenseData.safeParse(JSON.parse(unescapeHtml(field))).data;
  } catch {
    return undefined;
  }
}
