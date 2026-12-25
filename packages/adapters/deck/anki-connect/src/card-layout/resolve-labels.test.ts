import { describe, expect, it } from "vitest";
import { CardSettings } from "./card-settings.schema.ts";
import { resolveLabels } from "./resolve-labels.ts";

const labels = (settings: unknown) => resolveLabels(CardSettings.parse(settings), "de-AT");

describe("resolveLabels", () => {
  it("uses the language that the user learns by default", () => {
    expect(labels({})).toBe("learning");
  });

  it("can be set for all languages and for one", () => {
    expect(labels({ labels: "native" })).toBe("native");
    expect(labels({ labels: "native", byLanguage: { de: { labels: "english" } } })).toBe("english");
  });

  it("is not reset by the preset of the language", () => {
    expect(labels({ labels: "native", byLanguage: { de: { preset: "full" } } })).toBe("native");
  });
});
