import type { z } from "zod";
import { unescapeHtml } from "./escape-html.ts";

/** `undefined` if the field is empty or somebody changed it so that it cannot be read. */
export function readJsonField<T>(field: string, schema: z.ZodType<T>): T | undefined {
  try {
    return schema.safeParse(JSON.parse(unescapeHtml(field))).data;
  } catch {
    return undefined;
  }
}
