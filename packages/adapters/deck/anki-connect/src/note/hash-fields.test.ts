import { describe, expect, it } from "vitest";
import { hashFields } from "./hash-fields.ts";

describe("hashFields", () => {
  it("has a hash for each field, also for an empty one that the user may fill", () => {
    expect(hashFields({ Word: "a", Forms: "" })).toEqual({ Word: "e40c292c", Forms: "811c9dc5" });
  });

  it("is the same for both ways to write an accent", () => {
    expect(hashFields({ Word: "Häuser".normalize("NFD") })).toEqual(
      hashFields({ Word: "Häuser".normalize("NFC") }),
    );
  });
});
