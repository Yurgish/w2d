import { describe, expect, it } from "vitest";
import { orderLike } from "./order-like.ts";

const usual = ["word", "reading", "audio", "example"];

describe("orderLike", () => {
  it("keeps the order that the user made", () => {
    expect(orderLike(["word", "audio"], ["audio", "word", "example"], usual)).toEqual([
      "audio",
      "word",
    ]);
  });

  it("puts something new after what usually stands before it", () => {
    expect(orderLike(["word", "reading", "example"], ["word", "example"], usual)).toEqual([
      "word",
      "reading",
      "example",
    ]);
    expect(orderLike(["word", "audio"], ["audio"], usual)).toEqual(["word", "audio"]);
  });
});
