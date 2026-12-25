import { isDeepStrictEqual } from "node:util";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CardLayout, LayoutSettings, PresetId } from "@w2d/deck-anki-connect";
import { PRESET_IDS, PRESETS } from "@w2d/deck-anki-connect";
import { choosePreset } from "#adapters/config-file/cards/language-cards.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { CardsDeps, CurrentCards } from "./cards-setup.types.ts";

const QUESTION = "How should the cards look?";

const PRESET_LABELS: Readonly<Record<PresetId, string>> = {
  minimal: "Minimal: the word, its audio, the translation, and examples",
  standard: "Standard: also the definition, the forms, and synonyms",
  full: "Full: everything the note has",
};

/** The user sees the cards first. Returns the settings that the language gets of its own. */
export async function askCards(
  { own, layout }: CurrentCards,
  { terminal, showPreview }: CardsDeps,
): Promise<Result<LayoutSettings, CliError>> {
  if (!terminal.interactive) {
    return err({ code: "no_terminal", question: QUESTION });
  }
  terminal.info(`Your browser shows the cards of all presets: ${await showPreview()}`);
  const chosen = await terminal.select(
    QUESTION,
    PRESET_IDS.map((id) => ({ value: id, label: PRESET_LABELS[id] })),
    findPreset(layout),
  );
  if (!chosen.ok) {
    return chosen;
  }
  const preset = PRESET_IDS.find((id) => id === chosen.value);
  return preset ? ok(choosePreset(own, preset)) : err({ code: "cancelled" });
}

function findPreset(layout: CardLayout): PresetId | undefined {
  return PRESET_IDS.find((id) => isDeepStrictEqual(PRESETS[id], layout));
}
