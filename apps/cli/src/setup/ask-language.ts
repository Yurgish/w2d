import type { Result } from "@w2d/core";
import { primaryLanguage } from "@w2d/core";
import { languageName } from "../language/language-name.ts";
import { COMMON_LANGUAGES } from "../language/languages.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";

const OTHER = "other";

/** `taken` is a language the answer must differ from. */
export async function askLanguage(
  terminal: Terminal,
  message: string,
  { suggested, taken }: { suggested?: string | undefined; taken?: string | undefined } = {},
): Promise<Result<string, CliError>> {
  const isTaken = (code: string) =>
    taken !== undefined && primaryLanguage(code) === primaryLanguage(taken);

  const codes = new Set<string>(COMMON_LANGUAGES);
  if (suggested !== undefined) {
    codes.add(suggested);
  }
  const choices = [...codes].flatMap((code) =>
    isTaken(code) ? [] : [{ value: code, label: `${languageName(code)} (${code})` }],
  );
  const initial = suggested !== undefined && !isTaken(suggested) ? suggested : undefined;
  const choice = await terminal.select(
    message,
    [...choices, { value: OTHER, label: "Other" }],
    initial,
  );
  if (!choice.ok || choice.value !== OTHER) {
    return choice;
  }

  return terminal.ask("Language code, e.g. uk or pt-BR", (code) => {
    if (languageName(code) === undefined) {
      return "Unknown language code";
    }
    return isTaken(code) ? "Choose a language other than your native one" : undefined;
  });
}
