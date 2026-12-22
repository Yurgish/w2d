import type { LookupInput, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { ProviderId } from "@w2d/llm-openai-compatible";
import { Command, InvalidArgumentError, Option } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatListReport } from "#present/add-list/format-list-report.ts";
import { formatAddResult } from "#present/add-result/format-add-result.ts";
import type { CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddOverrides, PreparedAdd } from "./add-word.types.ts";

type Deps = Pick<CommandDeps, "prepareAdd" | "readList" | "show">;

interface Flags extends AddOverrides {
  readonly context?: readonly string[];
  readonly file?: string;
  readonly left?: boolean;
  readonly parallel?: number;
}

export function addCommand(deps: Deps): Command {
  return new Command("add")
    .description("Analyze a word, a phrase, or a list of them and add them to Anki")
    .argument("[text...]", "word, phrase, or sentence")
    .option(
      "-c, --context <sentence...>",
      "sentence the word was taken from; put it after the word",
    )
    .addOption(
      new Option(
        "-f, --file <path>",
        'add a list: a word or "word | sentence" on each line; - reads the input',
      ).conflicts(["left", "context"]),
    )
    .addOption(
      new Option("--left", "add the words that are left from earlier lists").conflicts("context"),
    )
    .addOption(
      new Option("--parallel <number>", "how many words of a list to work on at once").argParser(
        parsePositive,
      ),
    )
    .addOption(
      new Option("-p, --provider <name>", "AI provider for this time")
        .choices(ProviderId.options)
        .env("W2D_PROVIDER"),
    )
    .addOption(new Option("-m, --model <name>", "AI model for this time").env("W2D_MODEL"))
    .addOption(new Option("-d, --deck <name>", "Anki deck for this time").env("W2D_ANKI_DECK"))
    .action(async (words: string[], flags: Flags) => {
      const added = await runAdd(words.join(" "), flags, deps);
      deps.show(added.ok ? added.value : describeFailure(describeCliError(added.error)));
    });
}

async function runAdd(
  text: string,
  { context, file, left = false, parallel, ...overrides }: Flags,
  { prepareAdd, readList }: Deps,
): Promise<Result<CommandOutput, CliError>> {
  const isList = left || file !== undefined;
  if (isList === (text !== "")) {
    return err({ code: isList ? "word_and_list" : "no_word" });
  }
  // Before the settings: the first run asks many questions.
  const list = file === undefined ? ok([]) : await readList(file);
  if (!list.ok) {
    return list;
  }
  const prepared = await prepareAdd(overrides);
  if (!prepared.ok) {
    return prepared;
  }

  const { add, isLogged } = prepared.value;
  if (!isList) {
    const result = await add({ text, ...(context && { context: context.join(" ") }) });
    return ok(formatAddResult(result, isLogged));
  }
  const words = left ? await findLeftWords(prepared.value) : list;
  if (!words.ok) {
    return words;
  }
  if (words.value.length === 0) {
    return ok({ messages: [{ kind: "info", text: "No words are left" }], failed: false });
  }
  return ok(formatListReport(await prepared.value.addList(words.value, parallel), isLogged));
}

async function findLeftWords(
  prepared: PreparedAdd,
): Promise<Result<readonly LookupInput[], CliError>> {
  const left = await prepared.findLeftWords();
  return left.ok ? ok(left.value.map(({ word }) => word)) : left;
}

function parsePositive(value: string): number {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new InvalidArgumentError("It must be a whole number from 1.");
  }
  return number;
}
