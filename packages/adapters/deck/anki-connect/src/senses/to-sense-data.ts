import type { Analysis } from "@w2d/core";
import { SenseData } from "./sense-data.schema.ts";

/** The compiler stops here when the AI answers in a way that the stored data cannot keep. */
export function toSenseData(analysis: Analysis): SenseData {
  return SenseData.parse(analysis satisfies SenseData);
}
