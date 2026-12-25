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

  it("comes from the preset, which a language can have of its own", () => {
    expect(labels({ preset: "beginner" })).toBe("native");
    expect(labels({ preset: "beginner", labels: "english" })).toBe("english");
    expect(labels({ labels: "english", byLanguage: { de: { preset: "beginner" } } })).toBe(
      "native",
    );
  });
});
