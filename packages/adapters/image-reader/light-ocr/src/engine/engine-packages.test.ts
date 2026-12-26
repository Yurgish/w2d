import { expect, it } from "vitest";
import { enginePackages, MAIN_PACKAGE } from "./engine-packages.ts";

it("has the native package of the system, and the main one at the end", () => {
  const names = enginePackages("linux-x64-musl")?.map(({ name }) => name);
  expect(names?.[0]).toBe("@arcships/light-ocr-linux-x64-musl");
  expect(names?.at(-1)).toBe(MAIN_PACKAGE);
});

it("has nothing for an unknown system", () => {
  expect(enginePackages("freebsd-x64")).toBeUndefined();
});
