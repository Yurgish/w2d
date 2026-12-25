import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const partOfSpeech = {
  id: "partOfSpeech",
  field: "PartOfSpeech",
  sides: {
    "forward.front": "optional",
    "forward.back": "optional",
    "reverse.front": "optional",
    "reverse.back": "optional",
  },
  content: "{{PartOfSpeech}}",
} as const satisfies CardBlock;
