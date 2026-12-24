import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { Config } from "#adapters/config-file/config.schema.ts";
import type { SourceName } from "#adapters/config-file/pronunciation/source-name.schema.ts";
import { createSources } from "./create-sources.ts";

const places = { installId: undefined, piperFolder: join(tmpdir(), "w2d-no-piper") };

function settings(
  sources: SourceName[],
  sourcesByLanguage: Record<string, SourceName[]> = {},
): Config["pronunciation"] {
  return {
    sources,
    sourcesByLanguage,
    transcription: "simple",
    wikimedia: {},
    piper: { voices: { en: { voice: "en_GB-alba-medium", speaker: 0 } } },
  };
}

it.each([
  ["the common list", settings(["wikimedia"]), 1],
  ["nothing when it is empty", settings([]), 0],
  ["the list of the language", settings(["wikimedia"], { en: [] }), 0],
  ["the list of the region", settings([], { en: [], "en-GB": ["wikimedia"] }), 1],
])("uses %s", (_name, pronunciation, count) => {
  expect(createSources(pronunciation, "en-GB", places).sources).toHaveLength(count);
});

it("leaves out a voice that is not installed and says so", () => {
  const created = createSources(settings(["wikimedia", "piper"]), "en-GB", places);

  expect(created.sources.map(({ name }) => name)).toEqual(["wikimedia"]);
  expect(created.notReady).toEqual(["piper"]);
});
