import { expect, it } from "vitest";
import { findDoubt } from "./find-doubt.ts";

it.each([
  "ordeal",
  "Straßenbahnhaltestelle",
  "COVID-19",
  "випробування",
  "He's a well-known 20-year-old, isn't he?",
  "It cost $1,000,000 in 1999.",
])("sees nothing wrong with %j", (text) => {
  expect(findDoubt(text)).toBeUndefined();
});

it.each([
  "Passw0rd!",
  "correct_horse_battery",
  "sk-proj-a1b2c3d4e5f6",
  "me@example.com",
  "https://example.com/page",
  "4111 1111 1111 1111",
  "my password is Passw0rd!",
])("takes %j for something private", (text) => {
  expect(findDoubt(text)).toBe("private");
});

it("notices a long text", () => {
  expect(findDoubt("word ".repeat(61))).toBe("long");
});
