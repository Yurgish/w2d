import type { AnkiDeck } from "@w2d/anki";
import type { LlmProvider, Result, WordSource } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import type { AddWordDeps } from "../add/add-word.types.ts";
import type { CliError } from "../shared/cli-error.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import type { AttemptEvents } from "./log.types.ts";

/** The same dependencies, but everything that goes through them is also added to `events`. */
export function watchDeps(deps: AddWordDeps, events: AttemptEvents): AddWordDeps {
  const { llm, pronunciation, terminal, openDeck } = deps;
  return {
    ...deps,
    llm: watchLlm(llm, events),
    pronunciation: {
      ...pronunciation,
      sources: pronunciation.sources.map((source) => watchSource(source, events)),
    },
    terminal: watchTerminal(terminal, events),
    async openDeck() {
      const deck = await openDeck();
      return deck.ok ? ok(watchDeck(deck.value, events)) : deck;
    },
  };
}

function watchLlm(llm: LlmProvider, { ai }: AttemptEvents): LlmProvider {
  return {
    async generateStructured(request) {
      const reply = await llm.generateStructured(request);
      if (reply.ok) {
        const { error } = request.schema.safeParse(reply.value);
        ai.push({ answer: reply.value, ...(error && { problem: z.prettifyError(error) }) });
      } else {
        ai.push({ error: reply.error });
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
        const { author, license, pageUrl } = loaded.value;
        downloads.push({ ...file, author, license, pageUrl });
      } else {
        downloads.push({ ...file, error: loaded.error });
      }
      return loaded;
    },
  };
}

function watchTerminal(terminal: Terminal, { questions }: AttemptEvents): Terminal {
  const record = <T extends string | undefined>(question: string, answer: Result<T, CliError>) => {
    questions.push({ question, answer: answer.ok ? (answer.value ?? "yes") : answer.error.code });
    return answer;
  };
  return {
    ...terminal,
    confirm: async (message, suggested) =>
      record(message, await terminal.confirm(message, suggested)),
    select: async (message, choices) => record(message, await terminal.select(message, choices)),
  };
}

function watchDeck(deck: AnkiDeck, { duplicates }: AttemptEvents): AnkiDeck {
  return {
    ...deck,
    async findSameWord(note) {
      const existing = await deck.findSameWord(note);
      if (existing.ok) {
        duplicates.push(...existing.value.map(({ senses }) => senses));
      }
      return existing;
    },
  };
}
