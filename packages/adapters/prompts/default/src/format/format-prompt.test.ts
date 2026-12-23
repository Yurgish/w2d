import { expect, it } from "vitest";
import { formatPrompt } from "./format-prompt.ts";

it("passes the list as JSON, so its quotes and new lines are safe", () => {
  const request = { text: 'apple — "яблуко"\npear', nativeLang: "uk", learningLangs: ["en"] };
  expect(JSON.parse(formatPrompt.build(request).prompt)).toEqual(request);
});
