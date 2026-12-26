import { expect, it } from "vitest";
import { readSystem } from "./read-system.ts";

const processOf = (platform: string, header: object) =>
  ({
    platform,
    arch: "x64",
    report: { getReport: () => ({ header }) },
  }) as unknown as NodeJS.Process;

it.each([
  ["win32", {}, "win32-x64"],
  ["linux", { glibcVersionRuntime: "2.39" }, "linux-x64-gnu"],
  ["linux", {}, "linux-x64-musl"],
])("names %s with %o as %s", (platform, header, system) => {
  expect(readSystem(processOf(platform, header))).toBe(system);
});
