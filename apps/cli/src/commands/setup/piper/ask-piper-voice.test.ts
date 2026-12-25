import { err, ok } from "@w2d/core";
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

  expect(await askPiperVoice("en-GB", undefined, piper)).toEqual(
    ok({ voice: "en_GB-alba-medium", speaker: 0 }),
  );
  expect(stop).toHaveBeenCalledTimes(2);
  expect(optionsOf(terminal, 1)).toContain("stop");
});

it("offers no sample for a voice that the site does not have", async () => {
  const { terminal } = stubTerminal("en_US-glados-high", "use", "keep");
  const glados = { ...stubVoice("en_US-glados-high"), speakers: undefined };
  const piper = stubPiper(terminal, [glados]);

  expect(await askPiperVoice("en-US", undefined, piper)).toEqual(
    ok({ voice: "en_US-glados-high", speaker: 0 }),
  );
  expect(optionsOf(terminal, 0)).toEqual(["use", "back", "cancel"]);
  expect(piper.playSample).not.toHaveBeenCalled();
});

it("asks which speaker of a voice made from many people says the words", async () => {
  const { terminal, questions } = stubTerminal("en_US-libritts-high", "use", "7", "keep");
  const piper = stubPiper(terminal, [stubVoice("en_US-libritts-high")]);
  piper.listSpeakers.mockResolvedValue(Array.from({ length: 904 }, (_, number) => `p${number}`));

  expect(await askPiperVoice("en-US", undefined, piper)).toEqual(
    ok({ voice: "en_US-libritts-high", speaker: 7 }),
  );
  expect(questions[2]).toContain("From 0 to 903");
  expect(piper.speak).toHaveBeenCalledWith({ voice: "en_US-libritts-high", speaker: 7 }, "English");
});

it("takes the only recommended speaker without a question, also for its sample", async () => {
  const key = "de_DE-thorsten_emotional-medium";
  const { terminal, questions } = stubTerminal(key, "listen", "use", "keep");
  const names = ["amused", "angry", "neutral"];
  const voice = {
    ...stubVoice(key),
    speakers: names.map((name, number) => ({ name, sample: `https://samples/${number}.mp3` })),
  };
  const piper = stubPiper(terminal, [voice]);
  piper.listSpeakers.mockResolvedValue(names);

  expect(await askPiperVoice("de", undefined, piper)).toEqual(ok({ voice: key, speaker: 1 }));
  expect(piper.playSample).toHaveBeenCalledWith(voice, 1);
  expect(questions).toHaveLength(4);
  expect(vi.mocked(terminal.select).mock.calls[0]?.[1][0]?.label).toContain(
    "3 speakers, ★ 1 angry",
  );
});

it("shows the recommended voices first, finds the others by name, and can be cancelled", async () => {
  const { terminal } = stubTerminal("search", "back", "cancel");
  const voices = [stubVoice("de_DE-thorsten_emotional-medium"), stubVoice("de_DE-karlsson-low")];
  const piper = stubPiper(terminal, voices);

  expect(await askPiperVoice("de", undefined, piper)).toEqual(err({ code: "cancelled" }));
  expect(optionsOf(terminal, 0)).toEqual([
    "de_DE-thorsten_emotional-medium",
    "search",
    "site",
    "cancel",
  ]);
  expect(vi.mocked(terminal.search).mock.calls[0]?.[1].map(({ value }) => value)).toEqual([
    "de_DE-thorsten_emotional-medium",
    "de_DE-karlsson-low",
    "back",
    "site",
    "cancel",
  ]);
  expect(vi.mocked(terminal.select).mock.calls[0]?.[1][0]?.label).toMatch(/^★ /);
});
