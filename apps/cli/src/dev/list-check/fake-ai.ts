import { setTimeout } from "node:timers/promises";
import type { Analysis } from "@w2d/core";
import { startServer } from "./start-server.ts";

/** What the AI does instead of an answer. */
export type Trouble = "minute_limit" | "daily_limit" | "wrong_key" | "nonsense";

/** Words of the test lists: the start of a word says what the AI thinks of it. */
const TEST_WORD = /\b(word|typo|unknown)\d+\b/u;

/** Like Ollama. `trouble` chooses what happens to a request by its number. */
export async function startFakeAi() {
  const state = {
    requests: 0,
    active: 0,
    mostActive: 0,
    trouble: (_request: number): Trouble | undefined => undefined,
  };

  const server = await startServer(async (body, request, response) => {
    response.setHeader("content-type", "application/json");
    if (request.url?.endsWith("/models")) {
      response.end(JSON.stringify({ data: [{ id: "gemma3" }] }));
      return;
    }

    state.requests++;
    state.active++;
    state.mostActive = Math.max(state.mostActive, state.active);
    const trouble = state.trouble(state.requests);
    await setTimeout(5);
    state.active--;

    switch (trouble) {
      case "minute_limit":
      case "daily_limit":
        // The AI SDK repeats the request by itself, and this header makes it quick.
        response.writeHead(429, { "retry-after-ms": "1" });
        response.end(JSON.stringify(limitError(trouble === "daily_limit" ? "7200s" : "0.1s")));
        return;
      case "wrong_key":
        response.writeHead(401);
        response.end(JSON.stringify({ error: { message: "Invalid API key" } }));
        return;
      case "nonsense":
        response.end(JSON.stringify(completion('{"lemma": 5}')));
        return;
      case undefined:
        response.end(JSON.stringify(completion(JSON.stringify(analyze(body)))));
    }
  });
  return { ...server, state };
}

function limitError(retryDelay: string) {
  const details = [{ "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay }];
  return [{ error: { code: 429, message: "Quota exceeded", details } }];
}

function completion(content: string) {
  const message = { role: "assistant", content };
  return { choices: [{ index: 0, message, finish_reason: "stop" }] };
}

function analyze(request: string): Analysis {
  const [word = "", kind] = TEST_WORD.exec(request) ?? [];
  const isOk = kind === "word";
  return {
    status: kind === "unknown" ? "not_found" : isOk ? "ok" : "needs_clarification",
    input: word,
    detectedLanguage: "en",
    confidence: 1,
    correctedSpelling: kind === "typo" ? word.replace("typo", "word") : null,
    entryType: "word",
    lemma: word,
    inputFormNote: null,
    reading: null,
    gender: null,
    article: null,
    forms: [],
    literalTranslation: null,
    senses: isOk ? [senseOf(word)] : [],
    clarification: kind === "typo" ? { question: "Це помилка?", options: [] } : null,
  };
}

function senseOf(word: string): Analysis["senses"][number] {
  return {
    partOfSpeech: "noun",
    fixedPreposition: null,
    translations: [`переклад ${word}`],
    definition: `The meaning of ${word}.`,
    definitionL1: null,
    examples: [],
    register: "neutral",
    domain: null,
    synonyms: [],
    antonyms: [],
    matchesContext: false,
  };
}
