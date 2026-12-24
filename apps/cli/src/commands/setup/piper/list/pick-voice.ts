import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { Voice } from "@w2d/pronunciation-piper";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";
import { describeVoice } from "./describe-voice.ts";
import { findRecommended } from "./find-recommended.ts";

const QUESTION = "Which voice should say the words that nobody recorded?";
const SEARCH = "search";
const BACK = "back";
const SITE = "site";
const CANCEL = "cancel";

/**
 * The recommended voices and the one in use; the others are found by typing their name.
 * Without recommended voices, all of them at once.
 */
export async function pickVoice(
  voices: readonly Voice[],
  current: string | undefined,
  terminal: Terminal,
  openSite: () => void,
): Promise<Result<Voice, CliError>> {
  const short = voices.filter((voice) => findRecommended(voice) || voice.key === current);
  const choice = (voice: Voice) => ({ value: voice.key, label: describeVoice(voice, current) });
  const site = { value: SITE, label: "Listen to all voices on the Piper site" };
  const cancel = { value: CANCEL, label: "Cancel" };
  let isAll = short.length === 0;
  for (;;) {
    const answer = isAll
      ? await terminal.search(
          QUESTION,
          [
            ...voices.map(choice),
            ...(short.length > 0 ? [{ value: BACK, label: "Back to the recommended" }] : []),
            site,
            cancel,
          ],
          current,
        )
      : await terminal.select(
          QUESTION,
          [
            ...short.map(choice),
            { value: SEARCH, label: `Find another voice: ${voices.length} in all` },
            site,
            cancel,
          ],
          current,
        );
    if (!answer.ok) {
      return answer;
    }
    switch (answer.value) {
      case CANCEL:
        return err({ code: "cancelled" });
      case SITE:
        openSite();
        continue;
      case SEARCH:
      case BACK:
        isAll = answer.value === SEARCH;
        continue;
    }
    const voice = voices.find(({ key }) => key === answer.value);
    if (voice !== undefined) {
      return ok(voice);
    }
  }
}
