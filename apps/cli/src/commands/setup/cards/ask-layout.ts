import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { CardLayout, SensePartId } from "@w2d/deck-anki-connect";
import { CARD_KINDS, PRESETS, SENSE_PARTS, sideChoices } from "@w2d/deck-anki-connect";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { askList } from "./ask-list.ts";
import { BLOCK_NAMES, CARD_NAMES, PART_NAMES } from "./card-names.ts";

/** Asks about each side of each card and about the parts of a meaning. */
export async function askLayout(
  current: CardLayout,
  terminal: Terminal,
): Promise<Result<CardLayout, CliError>> {
  const layout: { -readonly [Part in keyof CardLayout]: CardLayout[Part] } = { ...current };
  for (const card of CARD_KINDS) {
    const front = await askList(
      {
        message: `${CARD_NAMES[card.id]}. What is on the question?`,
        names: BLOCK_NAMES,
        ...sideChoices(card, "front"),
        current: current[card.id].front,
        usualOrder: withRest(
          PRESETS.intermediate[card.id].front,
          sideChoices(card, "front").optional,
        ),
      },
      terminal,
    );
    if (!front.ok) {
      return front;
    }
    const choices = sideChoices(card, "back", front.value);
    const back = await askList(
      {
        message: `${CARD_NAMES[card.id]}. What does the answer add?`,
        names: BLOCK_NAMES,
        ...choices,
        current: current[card.id].back,
        usualOrder: withRest(PRESETS.intermediate[card.id].back, choices.optional),
      },
      terminal,
    );
    if (!back.ok) {
      return back;
    }
    layout[card.id] = { front: front.value, back: back.value };
  }
  const senses = await askSenses(current.senses, terminal);
  if (!senses.ok) {
    return senses;
  }
  const folded = await askFolded(senses.value, current.folded, terminal);
  return folded.ok ? ok({ ...layout, senses: senses.value, folded: folded.value }) : folded;
}

async function askSenses(
  current: readonly SensePartId[],
  terminal: Terminal,
): Promise<Result<SensePartId[], CliError>> {
  const idsOf = (isRequired: boolean) =>
    SENSE_PARTS.flatMap(({ id, required = false }) => (required === isRequired ? id : []));
  const picked = await askList(
    {
      message: "What does each meaning have?",
      names: PART_NAMES,
      required: idsOf(true),
      optional: idsOf(false),
      current,
      usualOrder: withRest(PRESETS.intermediate.senses, idsOf(false)),
    },
    terminal,
  );
  if (!picked.ok) {
    return picked;
  }
  const chosen = new Set<string>(picked.value);
  const orphans = new Set(
    SENSE_PARTS.flatMap(({ id, needs }) => (needs && !chosen.has(needs) ? id : [])),
  );
  return ok(picked.value.filter((id) => !orphans.has(id)));
}

/** Only the parts that the user has just chosen. */
async function askFolded(
  senses: readonly SensePartId[],
  current: readonly SensePartId[],
  terminal: Terminal,
): Promise<Result<SensePartId[], CliError>> {
  const foldable = SENSE_PARTS.flatMap(({ id, foldedClass }) =>
    foldedClass && senses.includes(id) ? id : [],
  );
  const picked = await terminal.selectMany(
    "What to hide until you tap 🌐?",
    foldable.map((id) => ({ value: id, label: PART_NAMES[id] })),
    foldable.filter((id) => current.includes(id)),
    { allowEmpty: true },
  );
  return picked.ok ? ok(foldable.filter((id) => picked.value.includes(id))) : picked;
}

/** A ready order, and at the end what it does not have. */
function withRest<Id>(order: readonly Id[], ids: readonly Id[]): Id[] {
  return [...new Set([...order, ...ids])];
}
