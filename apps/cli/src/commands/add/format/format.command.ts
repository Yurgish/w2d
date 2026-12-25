import { Command } from "commander";
import { wordListLine } from "#adapters/word-list/write-word-list.ts";
import type { CommandDeps } from "#commands/commands.types.ts";
import { formatListReport } from "#present/add-list/format-list-report.ts";
import type { CommandOutput } from "#present/command-output.types.ts";
import { describeCliError } from "#present/errors/describe-cli-error.ts";
import { describeDiagnosis } from "#present/errors/describe-diagnosis.ts";
import { describeFailure } from "#present/errors/describe-failure.ts";
import { reviewFormatted } from "./review-formatted.ts";

type Deps = Pick<CommandDeps, "prepareAdd" | "readText" | "show" | "terminal">;

export function formatCommand(deps: Deps): Command {
  return new Command("format")
    .description("Divide a list in any format into words with the AI, then add or save them")
    .argument("<file>", "the list; - reads the input and prints the result")
    .action(async (file: string) => deps.show(await runFormat(file, deps)));
}

async function runFormat(
  file: string,
  { prepareAdd, readText, terminal }: Deps,
): Promise<CommandOutput> {
  const text = await readText(file);
  if (!text.ok) {
    return describeFailure(describeCliError(text.error));
  }
  const prepared = await prepareAdd({});
  if (!prepared.ok) {
    return describeFailure(describeCliError(prepared.error));
  }
  const formatted = await prepared.value.formatList(text.value);
  if (!formatted.ok) {
    return describeFailure(describeDiagnosis(formatted.error));
  }
  if (!terminal.interactive) {
    const lines = formatted.value.words.map(wordListLine).join("\n");
    return { messages: [{ kind: "plain", text: lines }], failed: false };
  }

  const reviewed = await reviewFormatted(formatted.value, file, terminal);
  if (!reviewed.ok) {
    return describeFailure(describeCliError(reviewed.error));
  }
  if (reviewed.value.kind === "done") {
    return reviewed.value.output;
  }
  const report = await prepared.value.addList(reviewed.value.words);
  return formatListReport(report, prepared.value.isLogged, prepared.value.suggestsVoice);
}
