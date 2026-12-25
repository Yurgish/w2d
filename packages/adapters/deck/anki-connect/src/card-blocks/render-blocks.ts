import type { BlockId } from "./card-blocks.ts";
import { CARD_BLOCKS } from "./card-blocks.ts";

/** A template of Anki. A block whose field is empty leaves no gap. */
export function renderBlocks(ids: readonly BlockId[]): string {
  return ids
    .flatMap((id) => CARD_BLOCKS.filter((block) => block.id === id))
    .map(
      ({ id, field, content }) =>
        `{{#${field}}}<div class="block-${id}" dir="auto">${content}</div>{{/${field}}}`,
    )
    .join("\n");
}
