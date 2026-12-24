import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { SourceName } from "#adapters/config-file/pronunciation/source-name.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";

const CHOOSE = "choose";

const LABELS: Readonly<Record<SourceName, string>> = {
  wikimedia: "Wikimedia: people's recordings and transcriptions",
  piper: "Piper: a generated voice for words that nobody recorded",
};

/** The sources in the order they are asked; none turns audio and transcriptions off. */
export async function askSources(
  current: readonly SourceName[],
  terminal: Terminal,
): Promise<Result<SourceName[], CliError>> {
  const wanted = await terminal.select(
    "Audio and transcriptions for new notes?",
    [
      { value: CHOOSE, label: "Choose where they come from" },
      { value: "off", label: "Turn them off" },
    ],
    current.length > 0 ? CHOOSE : "off",
  );
  if (!wanted.ok) {
    return wanted;
  }
  if (wanted.value !== CHOOSE) {
    return ok([]);
  }
  const picked = await terminal.selectMany(
    "Which sources?",
    SourceName.options.map((name) => ({ value: name, label: LABELS[name] })),
    current,
  );
  return picked.ok
    ? orderSources(SourceName.array().parse(picked.value), current, terminal)
    : picked;
}

/** The user picks which of the rest comes next, until one is left. */
async function orderSources(
  picked: readonly SourceName[],
  current: readonly SourceName[],
  terminal: Terminal,
): Promise<Result<SourceName[], CliError>> {
  const rest = [...picked];
  const ordered: SourceName[] = [];
  while (rest.length > 1) {
    const next = await terminal.select(
      ordered.length === 0
        ? "Which source is asked first? A person's recording wins over the generated voice anyway"
        : "Which one next?",
      rest.map((name) => ({ value: name, label: LABELS[name] })),
      current.find((name) => rest.includes(name)),
    );
    if (!next.ok) {
      return next;
    }
    const name = SourceName.parse(next.value);
    ordered.push(name);
    rest.splice(rest.indexOf(name), 1);
  }
  return ok([...ordered, ...rest]);
}
