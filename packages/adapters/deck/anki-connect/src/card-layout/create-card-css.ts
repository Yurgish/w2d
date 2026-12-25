import type { CardBlock } from "#card-blocks/card-block.types.ts";
import { CARD_BLOCKS } from "#card-blocks/card-blocks.ts";
import type { SensePart } from "#senses/sense-part.types.ts";
import { SENSE_PARTS } from "#senses/sense-parts.ts";
import { CARD_CSS } from "./card-css.ts";
import type { CardLayout } from "./card-layout.types.ts";

const BLOCKS: readonly CardBlock[] = CARD_BLOCKS;
const PARTS: readonly SensePart[] = SENSE_PARTS;

/** Notes have all parts of a meaning, so a change here applies to old cards too. */
export function createCardCss({ senses }: CardLayout): string {
  const shown: readonly string[] = senses;
  const rules = [
    ...shown.map((id, index) => showPart(".sense-body", id, index)),
    ...PARTS.flatMap(({ id, fallback }) =>
      fallback && shown.includes(id) && !shown.includes(fallback.part)
        ? showPart(`.${fallback.className}`, fallback.part, shown.indexOf(id))
        : [],
    ),
    ...BLOCKS.flatMap(({ id, repeatedIn }) =>
      repeatedIn && shown.includes(repeatedIn) ? `.answer .block-${id} { display: none; }` : [],
    ),
  ];
  return `${CARD_CSS}\n${rules.join("\n")}\n`;
}

function showPart(parent: string, id: string, index: number): string {
  return `${parent} .part-${id} { display: block; order: ${index + 1}; }`;
}
