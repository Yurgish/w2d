import { PRESETS } from "@w2d/deck-anki-connect";
import { expect, it } from "vitest";
import { findDefinitions, withDefinitions } from "./definitions.ts";

it.each(["learning", "native", "both"] as const)("explains the meanings in: %s", (choice) => {
  for (const { senses } of [PRESETS.standard, PRESETS.full]) {
    const changed = withDefinitions(senses, choice);

    expect(findDefinitions(changed)).toBe(choice);
    expect(changed[0]).toBe("translation");
    expect(changed.indexOf("examples")).toBe(choice === "both" ? 3 : 2);
  }
});

it("does not add definitions where there are none", () => {
  expect(findDefinitions(PRESETS.minimal.senses)).toBeUndefined();
  expect(withDefinitions(PRESETS.minimal.senses, "native")).toEqual(PRESETS.minimal.senses);
});
