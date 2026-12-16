import type { AnkiDeck } from "@w2d/anki";
import type { LlmProvider, WordSource } from "@w2d/core";
import { ok } from "@w2d/core";
import { z } from "zod";
import type { AddWordDeps } from "../add/add-word.types.ts";
import type { Terminal } from "../terminal/terminal.types.ts";
import type { AttemptEvents } from "./log.types.ts";

/** The same dependencies, but everything that goes through them is also added to `events`. */
export function watchDeps(deps: AddWordDeps, events: AttemptEvents): AddWordDeps {
  const { llm, pronunciation, terminal, openDeck } = deps;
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
    terminal: watchTerminal(terminal, events),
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
  return {
    ...terminal,
    async confirm(message, suggested) {
      const answer = await terminal.confirm(message, suggested);
      questions.push({ question: message, answer: answer.ok ? "yes" : answer.error.code });
      return answer;
    },
    async select(message, choices, suggested) {
      const answer = await terminal.select(message, choices, suggested);
      const label = choices.find(({ value }) => answer.ok && value === answer.value)?.label;
      questions.push({
        question: message,
        answer: answer.ok ? (label ?? answer.value) : answer.error.code,
      });
      return answer;
    },
    async selectMany(message, choices, suggested) {
      const answer = await terminal.selectMany(message, choices, suggested);
      const labels = choices.flatMap(({ value, label }) =>
        answer.ok && answer.value.includes(value) ? [label] : [],
      );
      questions.push({
        question: message,
        answer: answer.ok ? labels.join(", ") : answer.error.code,
      });
      return answer;
    },
  };
}

function watchDeck(deck: AnkiDeck, { duplicates, replaced }: AttemptEvents): AnkiDeck {
  return {
    ...deck,
    async findSameWord(note) {
      const existing = await deck.findSameWord(note);
      if (existing.ok) {
        duplicates.push(...existing.value.map(({ senses }) => senses));
      }
      return existing;
    },
    replaceNote(existing, note) {
      const { id, fields, tags } = existing;
      // Before the answer: without it, nobody knows whether Anki has changed the note.
      replaced.push({ id, fields, tags });
      return deck.replaceNote(existing, note);
    },
  };
}
