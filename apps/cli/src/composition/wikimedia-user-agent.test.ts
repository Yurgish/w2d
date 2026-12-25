import { expect, it } from "vitest";
import { version } from "#shared/version.ts";
import { wikimediaUserAgent } from "./wikimedia-user-agent.ts";

it("names the installation and the contact", () => {
  expect(wikimediaUserAgent("3f9a0c1b2d4e", "me@example.org")).toBe(
    `words2deck/${version} (https://github.com/Yurgish/w2d; id 3f9a0c1b2d4e; contact me@example.org)`,
  );
});

it("leaves out what it does not know", () => {
  expect(wikimediaUserAgent(undefined, undefined)).toBe(
    `words2deck/${version} (https://github.com/Yurgish/w2d)`,
  );
});
