import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import { ProviderId } from "@w2d/llm-openai-compatible";
import { Command, InvalidArgumentError, Option } from "commander";
import { parseWordList } from "#adapters/word-list/parse-word-list.ts";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatListReport } from "#present/add-list/format-list-report.ts";
import { formatAddResult } from "#present/add-result/format-add-result.ts";
import { OLD_CARDS_HINT } from "#present/add-result/old-cards-hint.ts";
import type { CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddOverrides, PreparedAdd } from "./add-word.types.ts";
import type { ListFile, Reviewed } from "./format/review-formatted.types.ts";
import { wordsFromFile } from "./format/words-from-file.ts";

type Deps = Pick<CommandDeps, "prepareAdd" | "readText" | "show" | "terminal">;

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
  { prepareAdd, readText, terminal }: Deps,
): Promise<Result<CommandOutput, CliError>> {
  const isList = left || file !== undefined;
  if (isList === (text !== "")) {
    return err({ code: isList ? "word_and_list" : "no_word" });
  }
  // Before the settings: the first run asks many questions.
  const listFile = file === undefined ? ok(undefined) : await readListFile(file, readText);
  if (!listFile.ok) {
    return listFile;
  }
  const prepared = await prepareAdd(overrides);
  if (!prepared.ok) {
    return prepared;
  }

  const { add, isLogged } = prepared.value;
  if (!isList) {
    const result = await add({ text, ...(context && { context: context.join(" ") }) });
    return ok(await withCardsHint(formatAddResult(result, isLogged), prepared.value));
  }
  const chosen = listFile.value
    ? await wordsFromFile(listFile.value, { formatList: prepared.value.formatList, terminal })
    : await leftWordsToAdd(prepared.value);
  if (!chosen.ok) {
    return chosen;
  }
  if (chosen.value.kind === "done") {
    return ok(chosen.value.output);
  }
  const report = await prepared.value.addList(chosen.value.words, parallel);
  const output = formatListReport(report, isLogged, prepared.value.suggestsVoice);
  return ok(await withCardsHint(output, prepared.value));
}

/** Not after a failure: Anki may be closed, and the cards are not the main problem then. */
async function withCardsHint(
  output: CommandOutput,
  { hasOldCards }: PreparedAdd,
): Promise<CommandOutput> {
  if (output.failed || !(await hasOldCards())) {
    return output;
  }
  return { ...output, messages: [...output.messages, OLD_CARDS_HINT] };
}

async function readListFile(
  path: string,
  readText: Deps["readText"],
): Promise<Result<ListFile, CliError>> {
  const text = await readText(path);
  if (!text.ok) {
    return text;
  }
  const lines = parseWordList(text.value);
  return lines.ok ? ok({ path, text: text.value, lines: lines.value }) : lines;
}

async function leftWordsToAdd(prepared: PreparedAdd): Promise<Result<Reviewed, CliError>> {
  const left = await prepared.findLeftWords();
  if (!left.ok) {
    return left;
  }
  if (left.value.length === 0) {
    const text = "No words are left";
    return ok({ kind: "done", output: { messages: [{ kind: "info", text }], failed: false } });
  }
  return ok({ kind: "add", words: left.value.map(({ word }) => word) });
}

function parsePositive(value: string): number {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new InvalidArgumentError("It must be a whole number from 1.");
  }
  return number;
}
