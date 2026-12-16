import { styleText } from "node:util";
import type { Analysis } from "@w2d/core";

export function formatSummary(
  word: string,
  { entryType, senses }: Analysis,
  transcription?: string,
): string {
  const kinds =
    entryType === "word" ? new Set(senses.map((sense) => sense.partOfSpeech)) : [entryType];
  const kind = [...kinds].join(" / ").replaceAll("_", " ");

  const lines = senses.flatMap(({ translations, examples }, index) => {
    const example = examples[0]?.text;
    return [
      `${index + 1}. ${translations.join(", ")}`,
      ...(example ? [styleText("dim", `   ${example}`)] : []),
    ];
  });
  const details = [transcription, kind].filter(Boolean).join("  ");
  return [`${styleText("bold", word)}  ${styleText("dim", details)}`, ...lines].join("\n");
}
