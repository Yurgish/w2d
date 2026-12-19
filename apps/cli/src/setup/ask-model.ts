import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import type { ModelQuestion } from "./setup.types.ts";

const OTHER = ":other";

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
  const initial = offered.find((model) => sameModel(model, suggested));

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
    if (models !== undefined && !models.some((model) => sameModel(model, name.trim()))) {
      return `${providerName} has no model "${name.trim()}"`;
    }
    return undefined;
  });
  return typed.ok ? ok(typed.value.trim()) : typed;
}

/** Ollama lists `gemma3:latest` for `gemma3`. */
function sameModel(listed: string, name: string): boolean {
  return listed === name || listed === `${name}:latest`;
}
