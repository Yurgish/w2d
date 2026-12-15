import type { Result } from "@w2d/core";
import { ProviderId } from "@w2d/llm-openai-compatible";
import { Command, Option } from "commander";
import type { AddedWord } from "../add/add-word.types.ts";
import { historyPath } from "../config/config-path.ts";
import { openHistory } from "../history/open-history.ts";
import type { ProviderOverrides } from "../provider/choose-provider.types.ts";
import { printResult } from "../report/print-report.ts";
import { runSession } from "../session/run-session.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import { createTerminal } from "../terminal/create-terminal.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import type { AddFlags } from "./command.types.ts";
import { prepareAdd } from "./prepare-add.ts";

export function createProgram(): Command {
  const program = new Command("w2d")
    .description(
      "Turn words into Anki notes with AI. Without a command, asks for words one by one.",
    )
    .configureHelp({ showGlobalOptions: true })
    .addOption(
      new Option("-p, --provider <name>", "AI provider")
        .choices(ProviderId.options)
        .env("W2D_PROVIDER"),
    )
    .addOption(new Option("-m, --model <name>", "AI model").env("W2D_MODEL"))
    .action(async (flags: ProviderOverrides) => {
      const ended = await startSession(flags, createTerminal());
      if (!ended.ok) {
        finish(ended);
      }
    });

  program
    .command("add")
    .description("Analyze one word or phrase and add it to Anki")
    .argument("<text...>", "word, phrase, or sentence")
    .option("-c, --context <sentence>", "sentence the word was taken from")
    .action(async (words: string[], _flags: unknown, command: Command) => {
      const { context, ...overrides } = command.optsWithGlobals<AddFlags>();
      const prepared = await prepareAdd(overrides, createTerminal());
      const input = { text: words.join(" "), ...(context !== undefined && { context }) };
      finish(prepared.ok ? await prepared.value.add(input) : prepared);
    });

  return program;
}

async function startSession(
  flags: ProviderOverrides,
  terminal: Terminal,
): Promise<Result<undefined, CliError>> {
  const prepared = await prepareAdd(flags, terminal);
  if (!prepared.ok) {
    return prepared;
  }
  const { add, config } = prepared.value;
  const path = historyPath(process.env, process.platform);
  const history = await openHistory(path, config.history.limit, (message) =>
    terminal.warn(message),
  );
  return runSession(terminal, history, add, printResult);
}

function finish(result: Result<AddedWord, CliError>): void {
  printResult(result);
  if (!result.ok) {
    process.exitCode = 1;
  }
}
