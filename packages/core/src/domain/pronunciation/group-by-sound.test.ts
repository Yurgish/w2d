import { describe, expect, it } from "vitest";
import { groupBySound } from "./group-by-sound.ts";
import type { Pronunciation } from "./word-entry.types.ts";

function say(
  transcriptions: readonly [string, string?][],
  recordings: string[] = [],
): Pronunciation {
  return {
    partsOfSpeech: ["noun"],
    transcriptions: transcriptions.map(([ipa, region]) => ({
      ipa,
      accent: region ? { label: region, regions: [region] } : null,
    })),
    recordings: recordings.map((id) => ({ id, accent: null, synthetic: false })),
  };
}

describe("groupBySound", () => {
  it("ignores marks that authors omit", () => {
    expect(groupBySound([say([["/ˈboʊ̯/"]]), say([["/boʊ/"]])], "US")).toHaveLength(1);
  });

  it("keeps apart words that meet only in another accent", () => {
    const drop = say([
      ["/tɪɹ/", "US"],
      ["/tiə/", "NZ"],
    ]);
    const rip = say([
      ["/tɛɹ/", "US"],
      ["/tiə/", "NZ"],
    ]);
    expect(groupBySound([drop, rip], "US")).toEqual([[drop], [rip]]);
  });

  it("compares other accents if one word has nothing in the wanted one", () => {
    const both = say([
      ["/wɔtə/", "GB"],
      ["/wɑtɚ/", "US"],
    ]);
    expect(groupBySound([both, say([["/wɔtə/", "GB"]])], "US")).toHaveLength(1);
  });

  it("joins words with the same recording", () => {
    expect(groupBySound([say([["/a/"]], ["a.ogg"]), say([["/b/"]], ["a.ogg"])], "US")).toHaveLength(
      1,
    );
  });

  it("joins two groups through a third word", () => {
    const [a, b, both] = [say([["/a/"]]), say([["/b/"]]), say([["/a/"], ["/b/"]])];
    expect(groupBySound([a, b, both], "US")).toEqual([[a, b, both]]);
  });
});
