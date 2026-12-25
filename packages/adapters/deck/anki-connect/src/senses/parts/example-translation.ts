import type { SensePart } from "#senses/sense-part.types.ts";

/** `formatExample` writes it inside the example. */
export const exampleTranslation = {
  id: "exampleTranslation",
  needs: "examples",
  // Without the translation a tap opens nothing, so nothing says that it does.
  stylesWhenShown: [
    ".sense-body summary { cursor: pointer; }",
    // The space does not break, so the arrow never stands alone on a line.
    '.sense-body summary::after { content: "\\a0 ▾"; font-style: normal; }',
    '.sense-body [open] > summary::after { content: "\\a0 ▴"; }',
  ],
} as const satisfies SensePart;
