import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { ProviderId } from "@w2d/llm-openai-compatible";
import { Command, InvalidArgumentError, Option } from "commander";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatListReport } from "#present/add-list/format-list-report.ts";
import { formatAddResult } from "#present/add-result/format-add-result.ts";
import { OLD_CARDS_HINT } from "#present/add-result/old-cards-hint.ts";
import type { CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import type { AddOverrides, PreparedAdd } from "./add-word.types.ts";
import type { Reviewed } from "./format/review-formatted.types.ts";
import { wordsFromFile } from "./format/words-from-file.ts";
import type { RequestFlags } from "./request/add-request.types.ts";
import { readRequest } from "./request/read-request.ts";

type Deps = Pick<
  CommandDeps,
  | "prepareAdd"
  | "readClipboard"
  | "readImageFile"
  | "readImageText"
  | "readText"
  | "show"
  | "terminal"
>;

interface Flags extends AddOverrides, RequestFlags {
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
      new Option(
        "--clipboard",
        "add the text or picture you copied; after a word, find its sentence there",
      ).conflicts(["file", "left", "context"]),
    )
    .addOption(
      new Option(
        "--image <path>",
        "add from a picture with text; after a word, find its sentence there",
      ).conflicts(["file", "left", "context", "clipboard"]),
    )
    .option("--picture", "put the picture on the card too, without asking")
    .option("--no-picture", "take only the text of the picture, without asking")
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
  { clipboard, context, file, image, left, picture, parallel, ...overrides }: Flags,
  deps: Deps,
): Promise<Result<CommandOutput, CliError>> {
  // Before the settings: the first run asks many questions.
  const request = await readRequest(text, { clipboard, context, file, image, left, picture }, deps);
  if (!request.ok) {
    return request;
  }
  const prepared = await deps.prepareAdd(overrides);
  if (!prepared.ok) {
    return prepared;
  }

  const { add, addList, formatList, isLogged, suggestsVoice } = prepared.value;
  if (request.value.kind === "word") {
    const result = await add(request.value.input, request.value.image);
    return ok(await withCardsHint(formatAddResult(result, isLogged), prepared.value));
  }
  const chosen =
    request.value.kind === "list"
      ? await wordsFromFile(request.value.list, { formatList, terminal: deps.terminal })
      : await leftWordsToAdd(prepared.value);
  if (!chosen.ok) {
    return chosen;
  }
  if (chosen.value.kind === "done") {
    return ok(chosen.value.output);
  }
  const report = await addList(chosen.value.words, parallel);
  const output = formatListReport(report, isLogged, suggestsVoice);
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
