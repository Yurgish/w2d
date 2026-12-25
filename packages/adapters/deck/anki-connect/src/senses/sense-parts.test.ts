import { describe, expect, it } from "vitest";
import { SENSE_PARTS } from "./sense-parts.ts";

const ids: readonly string[] = SENSE_PARTS.map(({ id }) => id);

describe("SENSE_PARTS", () => {
  it("names only parts that exist", () => {
    for (const { needs, fallback, openedBy } of SENSE_PARTS) {
      for (const named of [needs, fallback?.part, openedBy]) {
        expect([undefined, ...ids]).toContain(named);
      }
    }
  });

  it("has the part that opens another one before it, because the styles look only forward", () => {
    for (const { id, openedBy } of SENSE_PARTS) {
      if (openedBy) {
        expect(ids.indexOf(openedBy)).toBeLessThan(ids.indexOf(id));
      }
    }
  });
});
