import { antonyms } from "./parts/antonyms.ts";
import { definition } from "./parts/definition.ts";
import { definitionNative } from "./parts/definition-native.ts";
import { exampleTranslation } from "./parts/example-translation.ts";
import { examples } from "./parts/examples.ts";
import { register } from "./parts/register.ts";
import { synonyms } from "./parts/synonyms.ts";
import { translation } from "./parts/translation.ts";
import type { SensePart } from "./sense-part.types.ts";

const parts = [
  translation,
  definition,
  definitionNative,
  examples,
  exampleTranslation,
  synonyms,
  antonyms,
  register,
] as const;
export type SensePartId = (typeof parts)[number]["id"];

/** In the order of the menu and of the docs. A new part is its own file and a line above. */
export const SENSE_PARTS: readonly SensePart<SensePartId>[] = parts;
