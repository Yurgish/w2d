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
    ...SENSE_PARTS.flatMap(({ id, openedBy }) =>
      openedBy && shown.includes(openedBy) && shown.includes(id) ? openWithTap(openedBy, id) : [],
    ),
    ...hideRepeats(layout),
  ];
  return `${CARD_CSS}\n${rules.join("\n")}\n`;
}

function showPart(parent: string, id: string, index: number): string {
  return `${parent} .${rowClass(id)} { display: block; order: ${index + 1}; }`;
}

function openWithTap(opener: string, opened: string): string[] {
  const row = `.sense-body .${rowClass(opener)}`;
  return [
    `.sense-body details.${rowClass(opener)}:not([open]) ~ .${rowClass(opened)} { display: none; }`,
    `${row} summary { cursor: pointer; }`,
    // The space does not break, so the arrow never stands alone on a line.
    `${row} summary::after { content: "\\a0 ▾"; font-style: normal; }`,
    `${row}[open] > summary::after, ${row} [open] > summary::after { content: "\\a0 ▴"; }`,
  ];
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
