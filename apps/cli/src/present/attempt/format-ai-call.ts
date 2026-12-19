import type { Sense } from "@w2d/core";
import { Analysis, PronunciationMatch } from "@w2d/core";
import type { Attempt } from "#adapters/attempt-log/attempt.schema.ts";

const OTHER_VERSION = "answered in a format of another version";

/** `senses` are those that the AI was asked about when it chose between pronunciations. */
export function formatAiCall(
  { purpose, answer, problem, error }: Attempt["ai"][number],
  senses: readonly Sense[],
): string {
  if (error) {
    return `failed: ${error.message}`;
  }
  if (problem !== undefined) {
    return `wrong answer: ${problem}`;
  }
  return purpose === "analysis" ? formatAnalysis(answer) : formatMatch(answer, senses);
}

function formatAnalysis(answer: unknown): string {
  const parsed = Analysis.safeParse(answer);
  if (!parsed.success) {
    return OTHER_VERSION;
  }

  const { status, lemma, senses, correctedSpelling } = parsed.data;
  switch (status) {
    case "ok":
      return senses
        .map(({ partOfSpeech, translations }) => {
          return `${lemma}, ${partOfSpeech}: ${translations.join(", ")}`;
        })
        .join("\n");
    case "needs_clarification":
      return correctedSpelling ? `found a typo: ${correctedSpelling}` : "needs clarification";
    case "not_found":
      return "there is no such word";
  }
}

function formatMatch(answer: unknown, senses: readonly Sense[]): string {
  const parsed = PronunciationMatch.safeParse(answer);
  if (!parsed.success) {
    return OTHER_VERSION;
  }
  return parsed.data.matches
    .map(({ sense, rhymesWith, pronunciation }) => {
      const meaning = senses[sense - 1]?.translations.join(", ") ?? `meaning ${sense}`;
      const choice =
        pronunciation === null ? "no sure pronunciation" : `rhymes with "${rhymesWith}"`;
      return `${meaning}: ${choice}`;
    })
    .join("\n");
}
