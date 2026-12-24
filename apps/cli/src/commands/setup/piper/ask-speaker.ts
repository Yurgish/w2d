import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { nameSpeaker } from "./list/name-speaker.ts";
import type { RecommendedSpeaker } from "./list/recommended-voices.ts";

/** More names would not fit on the screen. */
const MAX_LISTED = 12;
const OTHER = "other";

/**
 * Asks unless it is the first time and the voice has just one recommended speaker, which is the
 * suggested one. Recommended speakers are offered first; any other is typed.
 */
export async function chooseSpeaker(
  speakers: readonly string[],
  recommended: readonly RecommendedSpeaker[],
  suggested: number,
  isFirst: boolean,
  terminal: Terminal,
): Promise<Result<number, CliError>> {
  const fitting = recommended.filter(({ number }) => number < speakers.length);
  if (isFirst && fitting.length === 1 && fitting[0]?.number === suggested) {
    return ok(suggested);
  }
  if (fitting.length === 0) {
    return typeSpeaker(speakers, suggested, terminal);
  }
  const picked = await terminal.select(
    `Which of its ${speakers.length} speakers?`,
    [
      ...fitting.map(({ number, note }) => ({
        value: String(number),
        label: [`★ ${nameSpeaker(speakers, number)}`, ...(note ? [note] : [])].join(" · "),
      })),
      { value: OTHER, label: `Another speaker, from 0 to ${speakers.length - 1}` },
    ],
    fitting.some(({ number }) => number === suggested) ? String(suggested) : OTHER,
  );
  if (!picked.ok) {
    return picked;
  }
  return picked.value === OTHER
    ? typeSpeaker(speakers, suggested, terminal)
    : ok(Number(picked.value));
}

/** A voice made from many people has a number for each of them, from 0, and maybe a name. */
async function typeSpeaker(
  speakers: readonly string[],
  suggested: number,
  terminal: Terminal,
): Promise<Result<number, CliError>> {
  const last = speakers.length - 1;
  const isListed =
    speakers.length <= MAX_LISTED && speakers.some((name, number) => name !== String(number));
  const choices = isListed
    ? speakers.map((name, number) => `${number} ${name}`).join(", ")
    : `From 0 to ${last}; the Piper site has a sample of each`;
  const find = (value: string) => {
    const number = /^\d+$/.test(value) ? Number(value) : speakers.indexOf(value);
    return number >= 0 && number <= last ? number : undefined;
  };
  const answer = await terminal.ask(
    `This voice has ${speakers.length} speakers. Which one? ${choices}`,
    (value) =>
      find(value.trim()) === undefined
        ? `A number from 0 to ${last}${isListed ? " or a name" : ""}`
        : undefined,
    String(suggested),
  );
  return answer.ok ? ok(find(answer.value.trim()) ?? suggested) : answer;
}
