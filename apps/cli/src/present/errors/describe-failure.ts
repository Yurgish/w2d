import type { CommandOutput } from "#present/command-output.types.ts";

export function describeFailure(message: string): CommandOutput {
  return { messages: [{ kind: "error", text: message }], failed: true };
}
