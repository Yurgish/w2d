import type { Result } from "@w2d/core";
import { ok } from "@w2d/core";
import { WikimediaContact } from "#adapters/config-file/pronunciation/wikimedia-contact.schema.ts";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import type { CliError } from "#shared/cli-error.types.ts";

const REMOVE = "-";

/** `undefined` if the user gives no contact or removes the old one. */
export async function askWikimediaContact(
  terminal: Terminal,
  current: string | undefined,
): Promise<Result<string | undefined, CliError>> {
  terminal.info(
    "Audio comes from Wikimedia. It asks programs for a contact, so that it can write to you " +
      "instead of blocking the program if something goes wrong. Only Wikimedia sees it.",
  );
  const hint = current === undefined ? "Enter skips" : `Enter keeps it, ${REMOVE} removes it`;
  const answer = await terminal.ask(
    `Your email or Wikimedia user name (${hint})`,
    (value) => {
      if (value.trim() === "" || value.trim() === REMOVE) {
        return undefined;
      }
      const checked = WikimediaContact.safeParse(value);
      return checked.success ? undefined : checked.error.issues[0]?.message;
    },
    current,
  );
  if (!answer.ok) {
    return answer;
  }
  const value = answer.value.trim();
  return ok(value === "" || value === REMOVE ? undefined : value);
}
