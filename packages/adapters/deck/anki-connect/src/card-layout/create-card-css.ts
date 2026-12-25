import { CARD_BLOCKS } from "#card-blocks/card-blocks.ts";
import { SENSE_PARTS } from "#senses/sense-parts.ts";
import { CARD_CSS } from "./card-css.ts";
import type { CardLayout } from "./card-layout.types.ts";

/** Notes have all parts of a meaning, so a change here applies to old cards too. */
export function createCardCss({ senses }: CardLayout): string {
  const shown: readonly string[] = senses;
  const rules = [
    ...shown.map((id, index) => showPart(".sense-body", id, index)),
    ...SENSE_PARTS.flatMap(({ id, fallback }) =>
      fallback && shown.includes(id) && !shown.includes(fallback.part)
        ? showPart(`.${fallback.className}`, fallback.part, shown.indexOf(id))
        : [],
    ),
    ...CARD_BLOCKS.flatMap(({ id, repeatedIn }) =>
      repeatedIn && shown.includes(repeatedIn) ? `.answer .block-${id} { display: none; }` : [],
    ),
  ];
  return `${CARD_CSS}\n${rules.join("\n")}\n`;
}

function showPart(parent: string, id: string, index: number): string {
  return `${parent} .part-${id} { display: block; order: ${index + 1}; }`;
}
