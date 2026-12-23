import { ok } from "@w2d/core";
import { expect, it, vi } from "vitest";
import type { Terminal } from "#adapters/terminal/terminal.types.ts";
import { stubPiper, stubVoice } from "#testing/stub-piper.ts";
import { stubTerminal } from "#testing/stub-terminal.ts";
import { askPiperVoice } from "./ask-piper-voice.ts";

const optionsOf = ({ select }: Terminal, question: number) =>
  vi.mocked(select).mock.calls[question]?.[1].map(({ value }) => value);

it("stops the sample when the user stops it or answers", async () => {
  const { terminal } = stubTerminal("en_GB-alba-medium", "listen", "stop", "listen", "use", "keep");
  const piper = stubPiper(terminal, [stubVoice("en_GB-alba-medium")]);
  const stop = vi.fn();
  piper.playSample.mockResolvedValue(ok({ ended: Promise.resolve("played"), stop }));

  expect(await askPiperVoice("en-GB", undefined, piper)).toEqual(ok("en_GB-alba-medium"));
  expect(stop).toHaveBeenCalledTimes(2);
  expect(optionsOf(terminal, 2)).toContain("stop");
});

it("offers no sample for a voice that the site does not have", async () => {
  const { terminal } = stubTerminal("en_US-glados-high", "use", "keep");
  const glados = { ...stubVoice("en_US-glados-high"), sample: undefined };
  const piper = stubPiper(terminal, [glados]);

  expect(await askPiperVoice("en-US", undefined, piper)).toEqual(ok("en_US-glados-high"));
  expect(optionsOf(terminal, 1)).toEqual(["use", "back"]);
  expect(piper.playSample).not.toHaveBeenCalled();
});
