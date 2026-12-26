import { err, ok } from "@w2d/core";
import { expect, it } from "vitest";
import { readClipboard } from "./read-clipboard.ts";

const missing = ["w2d-no-such-program"] as const;
const node = (script: string) => [process.execPath, "-e", script] as const;

it("takes the text from the first program that works", async () => {
  const programs = [missing, node("process.exit(1)"), node("process.stdout.write('Prüfung ґ')")];
  expect(await readClipboard("linux", programs)).toEqual(ok("Prüfung ґ"));
});

it("tells an empty clipboard, a missing program, and a failure apart", async () => {
  expect(await readClipboard("linux", [node("")])).toEqual(err({ code: "clipboard_empty" }));
  expect(await readClipboard("linux", [missing])).toEqual(err({ code: "clipboard_no_program" }));
  expect(await readClipboard("linux", [node("process.exit(1)"), missing])).toMatchObject({
    error: { code: "clipboard_unreadable" },
  });
});
