import type { Result } from "@w2d/core";
import { err } from "@w2d/core";
import {
  choosePreset,
  languageCards,
  withLanguageCards,
} from "#adapters/config-file/cards/language-cards.ts";
import { updateConfigFile } from "#adapters/config-file/update-config-file.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CardsRequest } from "#commands/config/cards/cards-request.types.ts";
import { applyCards } from "#composition/cards/apply-cards.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { ConfigOutcome } from "#present/config/config-outcome.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { loadSettings } from "./load-settings.ts";

/** `w2d config cards`: what the cards show, in the settings and in Anki. */
export async function configureCards(
  request: CardsRequest,
  environment: Environment,
  _terminal: Terminal,
): Promise<Result<ConfigOutcome, CliError>> {
  const { configPath } = environment;
  const config = await loadSettings(configPath);
  if (!config.ok) {
    return config;
  }
  const { cards, profile } = config.value;
  const previous = languageCards(cards, profile.learningLang);
  if (request.kind === "apply") {
    return applyCards({ config: config.value, previous }, environment);
  }
  if (request.kind === "ask") {
    return err({ code: "no_terminal", question: "How should the cards look?" });
  }
  const own = choosePreset(previous, request.preset);
  const saved = await updateConfigFile(configPath, (file) => ({
    ...file,
    cards: withLanguageCards(cards, profile.learningLang, own),
  }));
  return saved.ok ? applyCards({ config: saved.value, previous }, environment) : saved;
}
