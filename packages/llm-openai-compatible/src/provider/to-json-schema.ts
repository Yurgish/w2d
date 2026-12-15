import type { jsonSchema } from "ai";
import { z } from "zod";

export function toJsonSchema(schema: z.ZodType) {
  const { $schema: _, ...rest } = z.toJSONSchema(schema);
  return rest as Parameters<typeof jsonSchema>[0];
}
