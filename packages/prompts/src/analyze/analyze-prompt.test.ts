import { describe, expect, it } from "vitest";
import { analyzePrompt } from "./analyze-prompt.ts";

const request = {
  text: "bank",
  context: 'He said: "We sat on the river bank."',
  nativeLang: "uk",
  learningLangs: ["en"],
};

describe("analyzePrompt", () => {
  it("passes the request as JSON, so quotes in the context are safe", () => {
    expect(JSON.parse(analyzePrompt.build(request).prompt)).toEqual(request);
  });

  it("describes the problem on a retry", () => {
    const first = analyzePrompt.build(request);
    const retry = analyzePrompt.build(request, "senses: at least one is required");

    expect(retry.system).toBe(first.system);
    expect(retry.prompt).toContain(first.prompt);
    expect(retry.prompt).toContain("senses: at least one is required");
  });
});
