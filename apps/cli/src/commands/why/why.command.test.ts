import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { openLog } from "#adapters/attempt-log/open-log.ts";
import type { CommandDeps } from "#commands/commands.types.ts";
import { stubAttempt } from "#testing/stub-attempt.ts";
import { whyCommand } from "./why.command.ts";

const show = vi.fn<CommandDeps["show"]>();
let folder: string;
let logPath: string;
beforeEach(async () => {
  show.mockReset();
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
  logPath = join(folder, "log.jsonl");
  const log = await openLog(logPath, 10, vi.fn());
  await log.add(stubAttempt({ text: "give up" }));
  await log.add(stubAttempt({ text: "bank" }));
});
afterEach(() => rm(folder, { recursive: true }));

const run = (...args: string[]) => whyCommand({ logPath, show }).parseAsync(args, { from: "user" });
const shown = () => stripVTControlCharacters(show.mock.lastCall?.[0].messages[0]?.text ?? "");

it("explains the word, or the last attempt", async () => {
  await run("give", "up");
  expect(shown()).toMatch(/^give up · /u);
  await run();
  expect(shown()).toMatch(/^bank · /u);
});

it("shows the full answers of the AI only with --details", async () => {
  const log = await openLog(logPath, 10, vi.fn());
  await log.add(
    stubAttempt({ text: "bow", ai: [{ purpose: "analysis", answer: { lemma: "bow" } }] }),
  );
  await run();
  expect(shown()).not.toContain('"lemma": "bow"');
  await run("--details");
  expect(shown()).toMatch(/^bow · /u);
  expect(shown()).toContain('"lemma": "bow"');
});

it("fails when the word is not in the log", async () => {
  await run("ordeal");
  expect(show).toHaveBeenCalledWith({
    messages: [{ kind: "error", text: '"ordeal" is not in the log' }],
    failed: true,
  });
});
