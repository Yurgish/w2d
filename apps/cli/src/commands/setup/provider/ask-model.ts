import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { hasModel, isSameModel } from "#shared/has-model.ts";

const OTHER = ":other";

interface ModelQuestion {
  readonly providerName: string;
  readonly defaultModel: string;
  /** The model in the settings, if it belongs to the chosen provider. */
  readonly current: string | undefined;
  /** What the provider offers; `undefined` if it could not be asked. */
  readonly models: readonly string[] | undefined;
  /** A local provider lists only installed models, so all of them are offered. */
  readonly offerAll: boolean;
}

export async function askModel(
  terminal: Terminal,
  { providerName, defaultModel, current, models, offerAll }: ModelQuestion,
): Promise<Result<string, CliError>> {
  const suggested = current ?? defaultModel;
  const offered = offerAll && models !== undefined && models.length > 0 ? models : [suggested];
  const choices = offered.map((model) => ({
    value: model,
    label: model === defaultModel ? `${model} (recommended)` : model,
  }));
  const initial = offered.find((model) => isSameModel(model, suggested));

  const choice = await terminal.select(
    "Which model?",
    [...choices, { value: OTHER, label: "Other model" }],
    initial,
  );
  if (!choice.ok || choice.value !== OTHER) {
    return choice;
  }
  const typed = await terminal.ask("Model name", (name) => {
    if (name.trim() === "") {
      return "The name is empty";
    }
    if (models !== undefined && !hasModel(models, name.trim())) {
      return `${providerName} has no model "${name.trim()}"`;
    }
    return undefined;
  });
  return typed.ok ? ok(typed.value.trim()) : typed;
}
