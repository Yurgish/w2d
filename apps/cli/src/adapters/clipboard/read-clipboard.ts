import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { CliError } from "#shared/cli-error.types.ts";
import { errorMessage } from "#shared/error-message.ts";
import type { Copied } from "./clipboard.types.ts";

type Program = readonly [command: string, ...args: string[]];

const run = promisify(execFile);
const TIMEOUT_MS = 10_000;
const MAX_BYTES = 100 * 1024 * 1024;
/** No text in UTF-8 starts with this byte. */
const PNG_START = 0x89;

/** Bytes, because the console of Windows has its own encoding and loses letters. */
const WINDOWS_SCRIPT = [
  "Add-Type -AssemblyName System.Drawing",
  "$text = [string](Get-Clipboard -Raw)",
  "$image = if (-not $text.Trim()) { Get-Clipboard -Format Image }",
  "$stream = New-Object IO.MemoryStream",
  "if ($image) { $image.Save($stream, [Drawing.Imaging.ImageFormat]::Png) }",
  "$bytes = if ($image) { $stream.ToArray() } else { [Text.Encoding]::UTF8.GetBytes($text) }",
  "[Console]::OpenStandardOutput().Write($bytes, 0, $bytes.Length)",
].join("; ");

/** AppleScript gives a picture only as text: `«data PNGf89504E…»`. */
const MAC_IMAGE_SCRIPT = `osascript -e 'the clipboard as «class PNGf»' | perl -ne 'print pack("H*", $1) if /PNGf([0-9A-F]+)/'`;

/** Text first: a program that copies both, like an editor, means the text. */
const PROGRAMS: Partial<Record<NodeJS.Platform, readonly Program[]>> = {
  win32: [["powershell.exe", "-NoProfile", "-Command", WINDOWS_SCRIPT]],
  darwin: [
    // Without a UTF-8 locale pbpaste replaces letters that are not in ASCII.
    ["env", "LC_ALL=en_US.UTF-8", "pbpaste"],
    ["sh", "-c", MAC_IMAGE_SCRIPT],
  ],
};

const LINUX_PROGRAMS: readonly Program[] = [
  ["wl-paste", "--no-newline", "--type", "text"],
  ["wl-paste", "--type", "image/png"],
  ["xclip", "-selection", "clipboard", "-out"],
  ["xclip", "-selection", "clipboard", "-target", "image/png", "-out"],
  ["xsel", "--clipboard", "--output"],
];

export async function readClipboard(
  platform: NodeJS.Platform,
  programs: readonly Program[] = PROGRAMS[platform] ?? LINUX_PROGRAMS,
): Promise<Result<Copied, CliError>> {
  let failure: CliError = { code: "clipboard_no_program" };
  for (const [command, ...args] of programs) {
    try {
      const { stdout } = await run(command, args, {
        encoding: "buffer",
        maxBuffer: MAX_BYTES,
        timeout: TIMEOUT_MS,
        windowsHide: true,
      });
      const copied = toCopied(stdout);
      if (copied) {
        return ok(copied);
      }
      failure = { code: "clipboard_empty" };
    } catch (error) {
      if (!isMissing(error) && failure.code !== "clipboard_empty") {
        failure = { code: "clipboard_unreadable", detail: errorMessage(error) };
      }
    }
  }
  return err(failure);
}

function toCopied(output: Buffer): Copied | undefined {
  if (output[0] === PNG_START) {
    return { kind: "image", image: output };
  }
  const text = output.toString("utf8");
  return text.trim() === "" ? undefined : { kind: "text", text };
}

function isMissing(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}
