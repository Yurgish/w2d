import type { SensePart } from "./sense-part.types.ts";

/** In the order of the menu and of the docs. */
export const SENSE_PARTS = [
  { id: "translation", required: true },
  { id: "definition" },
  { id: "definitionNative" },
  { id: "examples" },
  { id: "exampleTranslation", inside: "examples" },
  { id: "synonyms" },
  { id: "antonyms" },
  { id: "register" },
] as const satisfies readonly SensePart[];
export type SensePartId = (typeof SENSE_PARTS)[number]["id"];
