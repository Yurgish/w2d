import { ok } from "@w2d/core";
import { expect, it, vi } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { contextFromImage, requestFromImage } from "./from-image.ts";

const text = "The trial was long. She tumed\ndown the offer.";

it("lets the user choose a sentence and fix it", async () => {
  const { terminal } = stubTerminal("She tumed down the offer.", "She turned down the offer.");
  expect(await requestFromImage(text, terminal)).toEqual(
    ok({ kind: "word", input: { text: "She turned down the offer." } }),
  );
  expect(vi.mocked(terminal.edit).mock.calls[0]?.[1]).toBe("She tumed down the offer.");
});

it("suggests the sentence that has the word", async () => {
  const { terminal } = stubTerminal("She tumed down the offer.", "");
  expect(await contextFromImage("Offer", text, terminal)).toEqual(
    ok({ kind: "word", input: { text: "Offer", context: "She tumed down the offer." } }),
  );
  expect(vi.mocked(terminal.select).mock.calls[0]?.[2]).toBe("She tumed down the offer.");
});

it("takes short lines as a list when the user says so", async () => {
  const { terminal } = stubTerminal("list");
  expect(await requestFromImage("trial\nset off", terminal)).toMatchObject(
    ok({ kind: "list", list: { lines: [{ text: "trial" }, { text: "set off" }] } }),
  );
});

it("sends nothing without the user", async () => {
  expect(await requestFromImage("ordeal", stubTerminal().terminal)).toMatchObject({
    error: { code: "no_terminal" },
  });
});
