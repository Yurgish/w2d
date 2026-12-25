import { ok } from "@w2d/core";
import { expect, it } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { askSources } from "./ask-sources.ts";

it("turns all audio off", async () => {
  const { terminal } = stubTerminal("off");

  expect(await askSources(["wikimedia"], terminal)).toEqual(ok([]));
});

it("asks for the order of more than one source", async () => {
  const { terminal, questions } = stubTerminal("choose", ["wikimedia", "piper"], "piper");

  expect(await askSources(["wikimedia"], terminal)).toEqual(ok(["piper", "wikimedia"]));
  expect(questions).toHaveLength(3);
});

it("needs no order for one source", async () => {
  const { terminal, questions } = stubTerminal("choose", ["wikimedia"]);

  expect(await askSources([], terminal)).toEqual(ok(["wikimedia"]));
  expect(questions).toHaveLength(2);
});
