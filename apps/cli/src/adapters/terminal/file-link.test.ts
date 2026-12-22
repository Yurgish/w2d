import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { fileLink } from "./file-link.ts";

const path = "/home/me/.config/w2d/config.json";

describe("fileLink", () => {
  it("makes a link where the terminal can open it", () => {
    expect(fileLink(path, { TERM_PROGRAM: "vscode" })).toBe(
      `\u001B]8;;${pathToFileURL(path).href}\u001B\\${path}\u001B]8;;\u001B\\`,
    );
  });

  it("leaves the path as it is in other terminals", () => {
    expect(fileLink(path, {})).toBe(path);
    expect(fileLink(path, { VTE_VERSION: "4600" })).toBe(path);
  });
});
