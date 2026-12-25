import { isDeepStrictEqual } from "node:util";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CardLayout, LayoutSettings, PresetId } from "@w2d/deck-anki-connect";
import { LabelChoice, PRESET_IDS, PRESETS } from "@w2d/deck-anki-connect";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { askLayout } from "./ask-layout.ts";
import { LABEL_NAMES, PRESET_NAMES } from "./card-names.ts";
import type { CardsDeps, CurrentCards } from "./cards-setup.types.ts";

const QUESTION = "How should the cards look?";
const CUSTOM = "custom";

/** The user sees the cards first. Returns the settings that the language gets of its own. */
export async function askCards(
  current: CurrentCards,
  deps: CardsDeps,
): Promise<Result<LayoutSettings, CliError>> {
  const { terminal, showPreview } = deps;
  if (!terminal.interactive) {
    return err({ code: "no_terminal", question: QUESTION });
  }
  terminal.info(`Your browser shows the cards of all presets: ${await showPreview()}`);
  return askUntilTaken(current, deps);
}

async function askUntilTaken(
  current: CurrentCards,
  deps: CardsDeps,
): Promise<Result<LayoutSettings, CliError>> {
  const { terminal, showPreview } = deps;
  const chosen = await terminal.select(
    QUESTION,
    [
      ...PRESET_IDS.map((id) => ({ value: id, label: PRESET_NAMES[id] })),
      { value: CUSTOM, label: "Choose what is on them yourself" },
    ],
    findPreset(current.layout) ?? CUSTOM,
  );
  if (!chosen.ok) {
    return chosen;
  }
  const preset = PRESET_IDS.find((id) => id === chosen.value);
  const layout = preset ? ok(PRESETS[preset]) : await askLayout(current.layout, terminal);
  if (!layout.ok) {
    return layout;
  }
  const labels = await askLabels(current, terminal);
  if (!labels.ok) {
    return labels;
  }
  if (preset) {
    return ok({ preset, ...labels.value });
  }

  const own = { ...layout.value, ...labels.value };
  terminal.info(`Your cards are next to the presets, as "yours": ${await showPreview(own)}`);
  const next = await terminal.select("Take these cards?", [
    { value: "take", label: "Yes" },
    { value: "change", label: "Change something else" },
    { value: "cancel", label: "No, leave everything as it was" },
  ]);
  if (!next.ok) {
    return next;
  }
  switch (next.value) {
    case "take":
      return ok(own);
    case "change":
      return askUntilTaken({ ...current, own, layout: layout.value }, deps);
    default:
      return err({ code: "cancelled" });
  }
}

/** Nothing is written when the answer is the same: then the common setting still works. */
async function askLabels(
  { own, labels }: CurrentCards,
  terminal: Terminal,
): Promise<Result<Pick<LayoutSettings, "labels">, CliError>> {
  const current = own?.labels ?? labels;
  const chosen = await terminal.select(
    'Words like "noun" and "plural" on new cards?',
    LabelChoice.options.map((value) => ({ value, label: LABEL_NAMES[value] })),
    current,
  );
  if (!chosen.ok) {
    return chosen;
  }
  const isSame = own?.labels === undefined && chosen.value === current;
  return ok(isSame ? {} : { labels: LabelChoice.parse(chosen.value) });
}

function findPreset(layout: CardLayout): PresetId | undefined {
  return PRESET_IDS.find((id) => isDeepStrictEqual(PRESETS[id], layout));
}
