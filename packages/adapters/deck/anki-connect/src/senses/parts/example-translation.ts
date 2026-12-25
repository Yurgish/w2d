import type { SensePart } from "#senses/sense-part.types.ts";

/** `formatExample` writes it inside the example. */
export const exampleTranslation = {
  id: "exampleTranslation",
  needs: "examples",
  openedBy: "examples",
} as const satisfies SensePart;
