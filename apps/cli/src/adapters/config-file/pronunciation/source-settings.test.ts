import { expect, it } from "vitest";
import { withSources } from "./source-settings.ts";

it("changes the common list unless the language has its own", () => {
  const file = { pronunciation: { sources: ["wikimedia"], sourcesByLanguage: { de: ["piper"] } } };

  expect(withSources(file, "en-GB", []).pronunciation).toEqual({
    sources: [],
    sourcesByLanguage: { de: ["piper"] },
  });
  expect(withSources(file, "de-AT", ["wikimedia", "piper"]).pronunciation).toEqual({
    sources: ["wikimedia"],
    sourcesByLanguage: { de: ["wikimedia", "piper"] },
  });
});
