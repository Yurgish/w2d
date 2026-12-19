import { expect, it } from "vitest";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import { describeDiagnosis } from "./describe-diagnosis.ts";

const detail = "details";
const provider = "gemini";
const url = "http://localhost:8765";
const baseUrl = "http://localhost:11434/v1";

it.each<[Diagnosis, string]>([
  [{ code: "anki_not_installed", detail }, "https://apps.ankiweb.net"],
  [{ code: "anki_connect_missing", detail }, "2055492159"],
  [{ code: "anki_unavailable", url, isLocal: true, detail }, `at ${url}: open it`],
  [{ code: "anki_unavailable", url, isLocal: false, detail }, "details\nOpen Anki"],
  [{ code: "anki_unauthorized", detail }, "W2D_ANKI_API_KEY"],
  [{ code: "llm_unauthorized", provider, keyFrom: "keychain", detail }, "w2d setup"],
  [{ code: "llm_unauthorized", provider, keyFrom: "environment", detail }, "W2D_GEMINI_API_KEY"],
  [{ code: "llm_rate_limited", provider, detail }, "Wait"],
  [{ code: "llm_no_answer", provider, baseUrl, isLocal: false, detail }, "internet connection"],
  [{ code: "llm_no_answer", provider: "ollama", baseUrl, isLocal: true, detail }, "Start Ollama"],
  [
    { code: "llm_model_missing", provider, model: "gemini-x", isLocal: false, detail },
    'no model "gemini-x"',
  ],
  [
    { code: "llm_model_missing", provider: "ollama", model: "gemma3", isLocal: true, detail },
    "ollama pull gemma3",
  ],
  [{ code: "llm_unavailable", provider, detail }, "Try again later"],
  [
    { code: "wrong_language", detected: "de", learning: ["en", "fr"] },
    "looks like German, but you are learning English, French",
  ],
])("explains %j", (diagnosis, text) => {
  expect(describeDiagnosis(diagnosis)).toContain(text);
});
