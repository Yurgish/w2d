import { SENSE_PARTS } from "./sense-parts.ts";

/** What the styles show, hide, and order for this part. */
export function rowClass(id: string): string {
  return SENSE_PARTS.find((part) => part.id === id)?.row ?? `part-${id}`;
}
