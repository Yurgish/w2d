import { isDeepStrictEqual } from "node:util";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CardLayout, CustomCards, LayoutSettings, PresetId } from "@w2d/deck-anki-connect";
import { LabelChoice, PRESET_IDS, PRESETS } from "@w2d/deck-anki-connect";
import type { Choice, Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { askLayout } from "./ask-layout.ts";
import { LABEL_NAMES, PRESET_NAMES } from "./card-names.ts";
import type { CardsDeps, CurrentCards } from "./cards-setup.types.ts";

const CUSTOM = "custom";
const SHOW = "show";

/** Returns the settings that the language gets of its own. */
export async function askCards(
  current: CurrentCards,
  deps: CardsDeps,
): Promise<Result<LayoutSettings, CliError>> {
  const chosen = await selectOrShow(
    {
      message: "How should the cards look?",
      choices: [
        ...PRESET_IDS.map((id) => ({ value: id, label: PRESET_NAMES[id] })),
        { value: CUSTOM, label: "Choose what is on them yourself" },
      ],
      suggested: findPreset(current.layout) ?? CUSTOM,
    },
    deps,
  );
  if (!chosen.ok) {
    return chosen;
  }
  const preset = PRESET_IDS.find((id) => id === chosen.value);
  return preset ? ok({ preset }) : askCustom(current, deps);
}

async function askCustom(
  current: CurrentCards,
  deps: CardsDeps,
): Promise<Result<LayoutSettings, CliError>> {
  const layout = await askLayout(current.layout, deps.terminal);
  if (!layout.ok) {
    return layout;
  }
  const labels = await askLabels(current.labels, deps.terminal);
  if (!labels.ok) {
    return labels;
  }
  const custom = { ...layout.value, labels: labels.value };
  const next = await selectOrShow(
    {
      message: "Take these cards?",
      choices: [
        { value: "take", label: "Yes" },
        { value: "change", label: "Change something else" },
        { value: "cancel", label: "No, leave everything as it was" },
      ],
      suggested: "take",
      custom,
    },
    deps,
  );
  if (!next.ok) {
    return next;
  }
  switch (next.value) {
    case "take":
      return ok(custom);
    case "change":
      return askCards({ layout: layout.value, labels: labels.value }, deps);
    default:
      return err({ code: "cancelled" });
  }
}

interface CardsQuestion {
  readonly message: string;
  readonly choices: readonly Choice[];
  readonly suggested: string;
  /** Shown on the page next to the presets. */
  readonly custom?: CustomCards;
}

/** The page opens only when the user asks for it, and then the question comes again. */
async function selectOrShow(
  question: CardsQuestion,
  deps: CardsDeps,
): Promise<Result<string, CliError>> {
  const { message, choices, suggested, custom } = question;
  const { terminal, showPreview } = deps;
  const show = { value: SHOW, label: "Look at the cards in the browser first" };
  const chosen = await terminal.select(message, [show, ...choices], suggested);
  if (!chosen.ok || chosen.value !== SHOW) {
    return chosen;
  }
  const path = await showPreview(custom);
  terminal.info(
    custom ? `Your cards are next to the presets, as "yours": ${path}` : `All presets: ${path}`,
  );
  return selectOrShow(question, deps);
}

async function askLabels(
  current: LabelChoice,
  terminal: Terminal,
): Promise<Result<LabelChoice, CliError>> {
  const chosen = await terminal.select(
    'Words like "noun" and "plural" on new cards?',
    LabelChoice.options.map((value) => ({ value, label: LABEL_NAMES[value] })),
    current,
  );
  return chosen.ok ? ok(LabelChoice.parse(chosen.value)) : chosen;
}

function findPreset(layout: CardLayout): PresetId | undefined {
  return PRESET_IDS.find((id) => isDeepStrictEqual(PRESETS[id], layout));
}
