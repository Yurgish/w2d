import type { Recording, Result, WordQuery, WordSourceError } from "@w2d/core";
import { ok, primaryLanguage } from "@w2d/core";
import { z } from "zod";
import type { WikimediaClient } from "#api/wikimedia-client.types.ts";
import { LANGUAGE_CODES } from "./language-codes.ts";

const COMMONS = "commons.wikimedia.org";
const FILE_PREFIX = "File:";

const Pages = z.object({
  query: z.object({
    pages: z.array(z.object({ title: z.string(), missing: z.boolean().optional() })),
  }),
});
const Search = z.object({ query: z.object({ search: z.array(z.object({ title: z.string() })) }) });

/** Looks for a file named after the word, e.g. `De-Kind.ogg` or `LL-Q188 (deu)-Author-Kind.wav`. */
export async function findOnCommons(
  client: WikimediaClient,
  { lemma, language }: WordQuery,
): Promise<Result<readonly Recording[], WordSourceError>> {
  const code = primaryLanguage(language);
  const title = `${FILE_PREFIX}${code.charAt(0).toUpperCase()}${code.slice(1)}-${lemma}.ogg`;
  const exact = await client.query(COMMONS, { action: "query", titles: title }, Pages);
  if (!exact.ok) {
    return exact;
  }
  const existing = exact.value?.query.pages.filter(({ missing }) => !missing) ?? [];
  const linguaLibreCode = LANGUAGE_CODES[code];
  if (existing.length > 0 || linguaLibreCode === undefined) {
    return ok(toRecordings(existing));
  }

  const found = await client.query(
    COMMONS,
    {
      action: "query",
      list: "search",
      srnamespace: "6",
      srlimit: "50",
      srsearch: `intitle:"${linguaLibreCode}" intitle:"${lemma.replaceAll('"', " ")}"`,
    },
    Search,
  );
  if (!found.ok) {
    return found;
  }
  // The search also finds longer phrases with this word.
  const ofThisWord = (found.value?.query.search ?? []).filter(
    ({ title }) =>
      title.startsWith(`${FILE_PREFIX}LL-`) &&
      title.includes(`(${linguaLibreCode})-`) &&
      title.endsWith(`-${lemma}.wav`),
  );
  return ok(toRecordings(ofThisWord));
}

function toRecordings(files: readonly { readonly title: string }[]): Recording[] {
  return files.map(({ title }) => ({
    id: title.slice(FILE_PREFIX.length),
    accent: null,
    synthetic: false,
  }));
}
