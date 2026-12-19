import type { Pronunciation, Result, WordQuery, WordSourceError } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import type { WikimediaClient } from "#api/wikimedia-client.types.ts";
import { languageHeading } from "./page/language-heading.ts";
import { splitSections } from "./page/split-sections.ts";
import { parsePronunciations } from "./pronunciations/parse-pronunciations.ts";

const Page = z.object({ parse: z.object({ text: z.string() }) });

/** English Wiktionary describes words of all languages. */
export async function findOnWiktionary(
  client: WikimediaClient,
  { lemma, language }: WordQuery,
): Promise<Result<readonly Pronunciation[], WordSourceError>> {
  // Many templates compute the transcription, so it is only in HTML and not in the wikitext.
  const params = { action: "parse", page: lemma, prop: "text", redirects: "1" };
  const page = await client.query("en.wiktionary.org", params, Page);
  if (!page.ok) {
    return page;
  }
  return ok(
    page.value
      ? parsePronunciations(splitSections(page.value.parse.text, languageHeading(language)))
      : [],
  );
}
