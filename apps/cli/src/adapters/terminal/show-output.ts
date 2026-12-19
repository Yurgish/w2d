import { log } from "@clack/prompts";
import type { CommandMessage, CommandOutput } from "#present/command-output.types.ts";

/** The end of every command: prints what it has to say and sets the exit code. */
export function showOutput({ messages, failed }: CommandOutput): void {
  for (const message of messages) {
    showMessage(message);
  }
  if (failed) {
    process.exitCode = 1;
  }
}

function showMessage({ kind, text }: CommandMessage): void {
  switch (kind) {
    case "success":
      log.success(text);
      break;
    case "info":
      log.info(text);
      break;
    case "error":
      log.error(text, { output: process.stderr });
      break;
    case "plain":
      process.stdout.write(`${text}\n`);
      break;
  }
}
