import { ok } from "@w2d/core";
import { expect, it, vi } from "vitest";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { chooseSpeaker } from "./ask-speaker.ts";

const names = ["amused", "angry", "disgusted", "drunk", "neutral"];

it("takes a typed name or number and rejects a speaker the voice does not have", async () => {
  const { terminal } = stubTerminal("angry", "0");

  expect(await chooseSpeaker(names, [], 0, true, terminal)).toEqual(ok(1));
  expect(await chooseSpeaker(names, [], 1, true, terminal)).toEqual(ok(0));
  const validate = vi.mocked(terminal.ask).mock.calls[0]?.[1];
  expect(validate?.("5")).toBe("A number from 0 to 4 or a name");
  expect(validate?.("sleepy")).toBeDefined();
});

it("takes the only recommended speaker at once, and offers it with the others later", async () => {
  const { terminal, questions } = stubTerminal("other", "3");
  const recommended = [{ number: 1 }];

  expect(await chooseSpeaker(names, recommended, 1, true, terminal)).toEqual(ok(1));
  expect(questions).toEqual([]);
  expect(await chooseSpeaker(names, recommended, 1, false, terminal)).toEqual(ok(3));
  expect(vi.mocked(terminal.select).mock.calls[0]?.[1]).toEqual([
    { value: "1", label: "★ 1 angry" },
    { value: "other", label: "Another speaker, from 0 to 4" },
  ]);
});

it("lets the user choose among several recommended speakers", async () => {
  const { terminal } = stubTerminal("4");
  const recommended = [{ number: 1, note: "yells" }, { number: 4 }];

  expect(await chooseSpeaker(names, recommended, 1, true, terminal)).toEqual(ok(4));
  expect(vi.mocked(terminal.select).mock.calls[0]?.[1].map(({ label }) => label)).toEqual([
    "★ 1 angry · yells",
    "★ 4 neutral",
    "Another speaker, from 0 to 4",
  ]);
});
