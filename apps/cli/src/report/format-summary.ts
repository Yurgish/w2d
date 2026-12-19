import { styleText } from "node:util";
import type { Analysis } from "@w2d/core";

export function formatSummary(word: string, analysis: Analysis, transcription?: string): string {
  const details = [transcription, kindOf(analysis)].filter(Boolean).join("  ");
  const lines = [`${styleText("bold", word)}  ${styleText("dim", details)}`];

  for (const [index, { translations, examples }] of analysis.senses.entries()) {
    lines.push(`${index + 1}. ${translations.join(", ")}`);
    const example = examples[0]?.text;
    if (example) {
      lines.push(styleText("dim", `   ${example}`));
    }
  }
  return lines.join("\n");
}

function kindOf({ entryType, senses }: Analysis): string {
  const kinds =
    entryType === "word" ? new Set(senses.map(({ partOfSpeech }) => partOfSpeech)) : [entryType];
  return [...kinds].join(" / ").replaceAll("_", " ");
}
