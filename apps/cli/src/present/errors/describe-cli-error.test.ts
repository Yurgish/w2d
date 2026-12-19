import { expect, it } from "vitest";
import type { CliError } from "#shared/cli-error.types.ts";
import { describeCliError } from "./describe-cli-error.ts";

const provider = "gemini";
const path = "/home/me/config.json";
const detail = "details";

it.each<[CliError, string]>([
  [{ code: "config_invalid", path, detail }, `Wrong settings in ${path}\ndetails`],
  [{ code: "config_not_json", path, detail }, `${path} is not valid JSON: details`],
  [
    { code: "api_key_missing", provider },
    'No API key for gemini: run "w2d setup", or set W2D_GEMINI_API_KEY',
  ],
  [
    { code: "environment_key_rejected", provider, detail },
    "Gemini did not accept the key in W2D_GEMINI_API_KEY: details",
  ],
  [
    { code: "keychain_failed", provider, reason: { code: "unavailable", message: "no D-Bus" } },
    "Or set the W2D_GEMINI_API_KEY environment variable",
  ],
  [
    { code: "keychain_failed", provider, reason: { code: "failed", message: "denied" } },
    "Could not use the system keychain: denied",
  ],
  [{ code: "word_not_in_log", word: "bow" }, '"bow" is not in the log'],
  [{ code: "no_terminal", question: "Which model?" }, "Run in a terminal to answer: Which model?"],
])("explains %j", (error, text) => {
  expect(describeCliError(error)).toContain(text);
});
