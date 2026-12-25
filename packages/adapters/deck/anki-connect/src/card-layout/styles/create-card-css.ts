import { CARD_BLOCKS } from "#card-blocks/card-blocks.ts";
import { CARD_KINDS } from "#card-kinds/card-kinds.ts";
import type { CardLayout } from "#card-layout/card-layout.types.ts";
import { rowClass } from "#senses/row-class.ts";
import { SENSE_PARTS } from "#senses/sense-parts.ts";
import { CARD_CSS } from "./card-css.ts";

/** Notes have all parts of a meaning, so a change here applies to old cards too. */
export function createCardCss(layout: CardLayout): string {
  const shown: readonly string[] = layout.senses;
  const rules = [
    ...shown.map((id, index) => showPart(".sense-body", id, index)),
    ...SENSE_PARTS.flatMap(({ id, fallback }) =>
      fallback && shown.includes(id) && !shown.includes(fallback.part)
        ? showPart(`.${fallback.className}`, fallback.part, shown.indexOf(id))
        : [],
    ),
    ...SENSE_PARTS.flatMap(({ id, stylesWhenShown = [] }) =>
      shown.includes(id) ? stylesWhenShown : [],
    ),
    ...hideRepeats(layout),
    ...foldParts(layout),
  ];
  return `${CARD_CSS}\n${rules.join("\n")}\n`;
}

function showPart(parent: string, id: string, index: number): string {
  return `${parent} .${rowClass(id)} { display: block; order: ${index + 1}; }`;
}

/** What the question of a card has is no secret on its answer, so there it is not folded. */
function foldParts(layout: CardLayout): string[] {
  return CARD_KINDS.flatMap((card) => {
    const asked = new Set(
      CARD_BLOCKS.flatMap(({ id, partOf }) =>
        partOf && layout[card.id].front.includes(id) ? partOf.part : [],
      ),
    );
    const hidden = SENSE_PARTS.flatMap(({ id, foldedClass }) =>
      foldedClass && layout.senses.includes(id) && layout.folded.includes(id) && !asked.has(id)
        ? `.answer.${card.id} .unfold:not([open]) ~ .senses .${foldedClass} { display: none; }`
        : [],
    );
    return hidden.length === 0 ? [] : [`.answer.${card.id} .unfold { display: block; }`, ...hidden];
  });
}

/** The answer has the question inside, so what is on both would be there twice. */
function hideRepeats(layout: CardLayout): string[] {
  return CARD_BLOCKS.flatMap(({ id, partOf }) => {
    if (!partOf || !layout.senses.includes(partOf.part)) {
      return [];
    }
    if (partOf.hides === "block") {
      return `.answer .block-${id} { display: none; }`;
    }
    return CARD_KINDS.flatMap((card) =>
      layout[card.id].front.includes(id)
        ? `.answer.${card.id} .sense:only-child .${rowClass(partOf.part)} { display: none; }`
        : [],
    );
  });
}
