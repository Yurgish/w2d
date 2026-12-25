import { expect, it } from "vitest";
import { nativePackage } from "./engine-packages.ts";

it.each([
  ["win32", "x64", "sherpa-onnx-win-x64"],
  ["darwin", "arm64", "sherpa-onnx-darwin-arm64"],
  ["linux", "arm", undefined],
])("finds the engine for %s %s", (platform, arch, name) => {
  expect(nativePackage(platform, arch)).toBe(name);
});
