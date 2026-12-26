import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";

type Program = readonly [command: string, ...args: string[]];

const run = promisify(execFile);
const TIMEOUT_MS = 10_000;

/** Bytes, because the console of Windows has its own encoding and loses letters. */
const WINDOWS_SCRIPT = [
  "$bytes = [Text.Encoding]::UTF8.GetBytes([string](Get-Clipboard -Raw))",
  "[Console]::OpenStandardOutput().Write($bytes, 0, $bytes.Length)",
].join("; ");

const PROGRAMS: Partial<Record<NodeJS.Platform, readonly Program[]>> = {
  win32: [["powershell.exe", "-NoProfile", "-Command", WINDOWS_SCRIPT]],
  // Without a UTF-8 locale pbpaste replaces letters that are not in ASCII.
  darwin: [["env", "LC_ALL=en_US.UTF-8", "pbpaste"]],
};

const LINUX_PROGRAMS: readonly Program[] = [
  ["wl-paste", "--no-newline", "--type", "text"],
  ["xclip", "-selection", "clipboard", "-out"],
  ["xsel", "--clipboard", "--output"],
];

export async function readClipboard(
  platform: NodeJS.Platform,
  programs: readonly Program[] = PROGRAMS[platform] ?? LINUX_PROGRAMS,
): Promise<Result<string, CliError>> {
  let failure: CliError = { code: "clipboard_no_program" };
  for (const [command, ...args] of programs) {
    try {
      const { stdout } = await run(command, args, { timeout: TIMEOUT_MS, windowsHide: true });
      return stdout.trim() === "" ? err({ code: "clipboard_empty" }) : ok(stdout);
    } catch (error) {
      if (!isMissing(error)) {
        failure = { code: "clipboard_unreadable", detail: errorMessage(error) };
      }
    }
  }
  return err(failure);
}

function isMissing(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}
