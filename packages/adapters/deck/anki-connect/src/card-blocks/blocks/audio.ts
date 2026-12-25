import type { CardBlock } from "#card-blocks/card-block.types.ts";

/** The license asks for the author, so the credits always come with the audio. */
export const audio = {
  id: "audio",
  field: "Audio",
  sides: {
    "forward.front": "optional",
    "forward.back": "optional",
    "reverse.front": "forbidden",
    "reverse.back": "optional",
  },
  content:
    '{{Audio}}{{#AudioSource}}<details class="credits"><summary>ⓘ</summary>{{AudioSource}}</details>{{/AudioSource}}',
} as const satisfies CardBlock;
