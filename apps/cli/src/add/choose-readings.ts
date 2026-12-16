import type { Reading, Result, Sense } from "@w2d/core";
import { ok } from "@w2d/core";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import { formatSenses } from "./describe-duplicate.ts";

/** Each reading becomes a card, so the user decides only when there are several. */
export async function chooseReadings(
  lemma: string,
  readings: readonly Reading<Sense>[],
  terminal: Terminal,
): Promise<Result<readonly Reading<Sense>[], CliError>> {
  if (readings.length < 2) {
    return ok(readings);
  }
  const chosen = await terminal.selectMany(
    `"${lemma}" has several pronunciations. Which cards to add?`,
    readings.map((reading, index) => ({ value: String(index), label: describeReading(reading) })),
    ["0"],
  );
  return chosen.ok
    ? ok(readings.filter((_, index) => chosen.value.includes(String(index))))
    : chosen;
}

function describeReading({ senses, transcription }: Reading<Sense>): string {
  const partsOfSpeech = new Set(senses.map(({ partOfSpeech }) => partOfSpeech));
  return [
    transcription.ok ? transcription.value.value : "",
    [...partsOfSpeech].join(", ").replaceAll("_", " "),
    formatSenses(senses.map(({ translations }) => translations)),
  ]
    .filter(Boolean)
    .join("  ");
}
