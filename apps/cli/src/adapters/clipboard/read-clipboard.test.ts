import { err, ok } from "@w2d/core";
import { expect, it } from "vitest";
import { readClipboard } from "./read-clipboard.ts";

const missing = ["w2d-no-such-program"] as const;
const node = (script: string) => [process.execPath, "-e", script] as const;

it("takes the text from the first program that works", async () => {
  const programs = [missing, node("process.exit(1)"), node("process.stdout.write('Prüfung ґ')")];
  expect(await readClipboard("linux", programs)).toEqual(ok({ kind: "text", text: "Prüfung ґ" }));
});

it("takes a picture when there is no text", async () => {
  const programs = [node(""), node("process.stdout.write(Buffer.from([0x89, 0x50, 0xff]))")];
  expect(await readClipboard("linux", programs)).toEqual(
    ok({ kind: "image", image: Buffer.from([0x89, 0x50, 0xff]) }),
  );
});

it("tells an empty clipboard, a missing program, and a failure apart", async () => {
  expect(await readClipboard("linux", [node("")])).toEqual(err({ code: "clipboard_empty" }));
  expect(await readClipboard("linux", [missing])).toEqual(err({ code: "clipboard_no_program" }));
  expect(await readClipboard("linux", [node("process.exit(1)"), missing])).toMatchObject({
    error: { code: "clipboard_unreadable" },
  });
});
