import type { SensePart } from "#senses/sense-part.types.ts";

/** `formatExample` writes it inside the example. */
export const exampleTranslation = {
  id: "exampleTranslation",
  needs: "examples",
  // Without the translation a tap opens nothing, so nothing says that it does.
  stylesWhenShown: [
    ".sense-body summary { cursor: pointer; }",
    '.sense-body summary::after { content: " ▾"; font-style: normal; }',
    '.sense-body [open] > summary::after { content: " ▴"; }',
  ],
} as const satisfies SensePart;
