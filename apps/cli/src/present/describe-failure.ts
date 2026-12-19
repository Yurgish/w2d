import type { CommandOutput } from "./command-output.types.ts";

export function describeFailure(message: string): CommandOutput {
  return { messages: [{ kind: "error", text: message }], failed: true };
}
