import { describe, expect, it } from "vitest";
import { forward } from "./kinds/forward.ts";
import { reverse } from "./kinds/reverse.ts";
import { sideChoices } from "./side-choices.ts";

describe("sideChoices", () => {
  it("tells what must be there from what the user chooses", () => {
    expect(sideChoices(reverse, "front")).toEqual({
      required: ["translation"],
      optional: ["partOfSpeech", "image"],
    });
  });

  it("does not offer on the answer what is on the question", () => {
    const { required, optional } = sideChoices(forward, "back", ["word", "reading"]);

    expect(required).toEqual(["senses"]);
    expect(optional).not.toContain("reading");
    expect(optional).toContain("audio");
  });
});
