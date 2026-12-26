import { expect, it } from "vitest";
import { enginePackages, MAIN_PACKAGE } from "./engine-packages.ts";

it("has the native package of the system, and the main one", () => {
  const names = enginePackages("linux-x64-musl")?.map(({ name }) => name);
  expect(names).toContain("@arcships/light-ocr-linux-x64-musl");
  expect(names).toContain(MAIN_PACKAGE);
});

it("has nothing for an unknown system", () => {
  expect(enginePackages("freebsd-x64")).toBeUndefined();
});
