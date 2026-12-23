import type { AddWordDeps, Deck, LlmProvider, WordSource } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import type { AttemptEvents } from "./log.types.ts";
import { watchUser } from "./watch-user.ts";

/** The same dependencies, but everything that goes through them is also added to `events`. */
export function watchDeps(deps: AddWordDeps, events: AttemptEvents): AddWordDeps {
  const { llm, pronunciation, user, openDeck } = deps;
  const { matcher } = pronunciation;
  return {
    ...deps,
    llm: watchLlm(llm, "analysis", events),
    pronunciation: {
      ...pronunciation,
      sources: pronunciation.sources.map((source) => watchSource(source, events)),
      matcher: matcher && {
        ...matcher,
        llm: watchLlm(matcher.llm, "pronunciation", events),
      },
    },
    user: watchUser(user, events),
    async openDeck() {
      const deck = await openDeck();
      return deck.ok ? ok(watchDeck(deck.value, events)) : deck;
    },
  };
}

function watchLlm(
  llm: LlmProvider,
  purpose: AttemptEvents["ai"][number]["purpose"],
  { ai }: AttemptEvents,
): LlmProvider {
  return {
    async generateStructured(request) {
      const reply = await llm.generateStructured(request);
      if (reply.ok) {
        const { error } = request.schema.safeParse(reply.value);
        ai.push({
          purpose,
          answer: reply.value,
          ...(error && { problem: z.prettifyError(error) }),
        });
      } else {
        ai.push({ purpose, error: reply.error });
      }
      return reply;
    },
  };
}

function watchSource(source: WordSource, { lookups, downloads }: AttemptEvents): WordSource {
  const { name } = source;
  return {
    name,
    async findWord(query) {
      const found = await source.findWord(query);
      const outcome = found.ok ? { entry: found.value } : { error: found.error };
      lookups.push({ source: name, lemma: query.lemma, language: query.language, ...outcome });
      return found;
    },
    async loadRecording(recording) {
      const loaded = await source.loadRecording(recording);
      const file = { source: name, id: recording.id };
      if (loaded.ok) {
        const { author, license, pageUrl, synthetic } = loaded.value;
        downloads.push({ ...file, author, license, pageUrl, synthetic });
      } else {
        downloads.push({ ...file, error: loaded.error });
      }
      return loaded;
    },
  };
}

function watchDeck(deck: Deck, { duplicates, replaced }: AttemptEvents): Deck {
  return {
    ...deck,
    async findSame(entry) {
      const existing = await deck.findSame(entry);
      if (existing.ok) {
        duplicates.push(...existing.value.map(({ senses }) => senses));
      }
      return existing;
    },
    replace(existing, entry) {
      const { id, fields, tags } = existing;
      // Before the answer: without it, nobody knows whether Anki has changed the note.
      replaced.push({ id, fields, tags });
      return deck.replace(existing, entry);
    },
  };
}
