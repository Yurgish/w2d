import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const partOfSpeech = {
  id: "partOfSpeech",
  field: "PartOfSpeech",
  reveals: [],
  content: "{{PartOfSpeech}}",
} as const satisfies CardBlock;
