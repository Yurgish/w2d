import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { resolveLabels, resolveLayout } from "@w2d/deck-anki-connect";
import {
  choosePreset,
  languageCards,
  withLanguageCards,
} from "#adapters/config-file/cards/language-cards.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import { openPage } from "#adapters/terminal/open-page.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CardsRequest } from "#commands/config/cards/cards-request.types.ts";
import { askCards } from "#commands/setup/cards/ask-cards.ts";
import { askReplaceEdited } from "#commands/setup/cards/ask-replace-edited.ts";
import { applyCards } from "#composition/cards/apply-cards.ts";
import { createShowPreview } from "#composition/cards/create-show-preview.ts";
import { undoCards } from "#composition/cards/undo-cards.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { ConfigOutcome } from "#present/config/config-outcome.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { loadSettings } from "./load-settings.ts";

/** `w2d config cards`: what the cards show, in the settings and in Anki. */
export async function configureCards(
  request: CardsRequest,
  environment: Environment,
  terminal: Terminal,
  open = openPage,
): Promise<Result<ConfigOutcome, CliError>> {
  const { configPath } = environment;
  const config = await loadSettings(configPath);
  if (!config.ok) {
    return config;
  }
  const { cards, profile } = config.value;
  const previous = languageCards(cards, profile.learningLang);
  if (request.kind === "undo") {
    return undoCards(config.value, environment, terminal);
  }
  if (request.kind === "apply") {
    return applyCards({ config: config.value, previous }, environment);
  }
  const own =
    request.kind === "preset"
      ? ok(choosePreset(previous, request.preset))
      : await askCards(
          {
            own: previous,
            layout: resolveLayout(cards, profile.learningLang),
            labels: resolveLabels(cards, profile.learningLang),
          },
          { terminal, showPreview: createShowPreview(profile.learningLang, environment, open) },
        );
  if (!own.ok) {
    return own;
  }
  const saved = await updateConfigFile(configPath, (file) => ({
    ...file,
    cards: withLanguageCards(cards, profile.learningLang, own.value),
  }));
  if (!saved.ok) {
    return saved;
  }
  return applyCards(
    { config: saved.value, previous },
    environment,
    request.kind === "ask" ? (noteType) => askReplaceEdited(noteType, terminal) : undefined,
  );
}
