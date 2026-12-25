import { expect, it } from "vitest";
import { openPlayground } from "#dev/list-check/open-playground.ts";

const HINT = "w2d config cards --apply";

it("updates the cards after a hint and brings them back", { timeout: 60_000 }, async () => {
  const { anki, run, saveStyles, close } = await openPlayground();
  const css = () => anki.models.get("words2deck English")?.css;
  try {
    expect((await run("add", "word0")).output).not.toContain(HINT);
    const before = css();

    await saveStyles(".card { color: teal; }");
    expect((await run("add", "word1")).output).toContain(HINT);
    expect(await run("config", "cards", "--apply")).toMatchObject({ code: 0 });
    expect(css()).toContain("color: teal");
    expect((await run("add", "word2")).output).not.toContain(HINT);

    expect(await run("config", "cards", "--undo")).toMatchObject({ code: 0 });
    expect(css()).toBe(before);
    expect(await run("config", "cards")).toMatchObject({ code: 1 });
  } finally {
    await close();
  }
});
