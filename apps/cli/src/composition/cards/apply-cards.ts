import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { LayoutSettings } from "@w2d/deck-anki-connect";
import { signNoteType } from "@w2d/deck-anki-connect";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { Environment } from "#composition/environment/environment.types.ts";
import type { CardsResult, ConfigOutcome } from "#present/config/config-outcome.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { openCards } from "./open-cards.ts";

interface Changed {
  readonly config: Config;
  /** What the language had of its own before `config`: `--undo` brings it back. */
  readonly previous: LayoutSettings | undefined;
}

/** Makes the cards in Anki look like in the settings. Without `askReplace`, edited ones stay. */
export async function applyCards(
  { config, previous }: Changed,
  environment: Environment,
  askReplace?: (noteType: string) => Promise<boolean>,
): Promise<Result<ConfigOutcome, CliError>> {
  const cards = await openCards(config, environment);
  const { name } = cards.noteType;
  const outcome = (result: CardsResult) => ok({ kind: "cards" as const, noteType: name, result });

  const installed = await cards.check();
  if (!installed.ok) {
    return outcome({ state: "failed", during: "apply", diagnosis: installed.error });
  }
  const { state } = installed.value;
  if (state === "missing" || state === "current" || state === "newer") {
    return outcome({ state });
  }
  if (state === "edited" && !(await askReplace?.(name))) {
    return outcome({ state: askReplace ? "kept" : "edited" });
  }
  const problem = await cards.change({
    old: { look: installed.value.look, cards: previous },
    next: signNoteType(cards.noteType),
  });
  if (!problem.ok) {
    return problem;
  }
  return outcome(
    problem.value
      ? { state: "failed", during: "apply", diagnosis: problem.value }
      : { state: "updated" },
  );
}
