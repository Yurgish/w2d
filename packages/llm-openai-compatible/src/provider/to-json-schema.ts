import type { jsonSchema } from "ai";
import { z } from "zod";

/** Converts a Zod schema to the plain JSON Schema that the AI SDK sends. */
export function toJsonSchema(schema: z.ZodType) {
  const { $schema: _, ...rest } = z.toJSONSchema(schema);
  return rest as Parameters<typeof jsonSchema>[0];
}
