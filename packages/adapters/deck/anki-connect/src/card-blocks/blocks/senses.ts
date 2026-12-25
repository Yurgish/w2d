import type { CardBlock } from "#card-blocks/card-block.types.ts";

export const senses = {
  id: "senses",
  field: "Senses",
  reveals: ["word", "meaning"],
  // One tap opens the folded parts of all meanings. It is here and not in the field, so it works
  // for the notes that are already there. The styles show it only when something is folded.
  content: '<details class="unfold"><summary>🌐</summary></details>{{Senses}}',
} as const satisfies CardBlock;
