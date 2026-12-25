import type { SensePartId } from "@w2d/deck-anki-connect";

/** In which language the meanings are explained. */
export const DEFINITIONS = {
  learning: ["definition"],
  native: ["definitionNative"],
  both: ["definition", "definitionNative"],
} as const satisfies Record<string, readonly SensePartId[]>;
export type DefinitionChoice = keyof typeof DEFINITIONS;

const isDefinition = (id: SensePartId) => DEFINITIONS.both.some((part) => part === id);

/** `undefined` if the meanings have no definitions. */
export function findDefinitions(senses: readonly SensePartId[]): DefinitionChoice | undefined {
  const hasLearning = senses.includes("definition");
  if (senses.includes("definitionNative")) {
    return hasLearning ? "both" : "native";
  }
  return hasLearning ? "learning" : undefined;
}

/** The chosen definitions stand where the first one was. */
export function withDefinitions(
  senses: readonly SensePartId[],
  choice: DefinitionChoice,
): SensePartId[] {
  const first = senses.findIndex(isDefinition);
  return senses.flatMap((id, index) => {
    if (index === first) {
      return DEFINITIONS[choice];
    }
    return isDefinition(id) ? [] : id;
  });
}
