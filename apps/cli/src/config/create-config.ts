import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { Result } from "@w2d/core";
import { ok, primaryLanguage } from "@w2d/core";
import { languageName } from "../language/language-name.ts";
import { COMMON_LANGUAGES } from "../language/languages.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import { Config } from "./config.schema.ts";

const OTHER = "other";

/** Saves only the answers, so later changes of the defaults still reach the user. */
export async function createConfig(
  path: string,
  terminal: Terminal,
): Promise<Result<Config, CliError>> {
  const nativeLang = await askLanguage(terminal, "Your native language?");
  if (!nativeLang.ok) {
    return nativeLang;
  }
  const learningLang = await askLanguage(
    terminal,
    "Which language are you learning?",
    nativeLang.value,
  );
  if (!learningLang.ok) {
    return learningLang;
  }

  const answers = { profile: { nativeLang: nativeLang.value, learningLang: learningLang.value } };
  const config = Config.parse(answers);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(answers, null, 2)}\n`, { flag: "wx" });
  return ok(config);
}

async function askLanguage(
  terminal: Terminal,
  message: string,
  taken?: string,
): Promise<Result<string, CliError>> {
  const isTaken = (code: string) =>
    taken !== undefined && primaryLanguage(code) === primaryLanguage(taken);

  const choices = COMMON_LANGUAGES.filter((code) => !isTaken(code)).map((code) => ({
    value: code,
    label: `${languageName(code)} (${code})`,
  }));
  const choice = await terminal.select(message, [...choices, { value: OTHER, label: "Other" }]);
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
