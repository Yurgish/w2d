import { ANKI_CONNECT_CODE, ankiPages } from "@w2d/deck-anki-connect";
import { apiKeyVariable } from "@w2d/llm-openai-compatible";
import { providerLabels } from "#present/provider-labels.ts";
import type { Diagnosis } from "#shared/diagnosis.schema.ts";
import { languageName } from "#shared/language-name.ts";

/** What is wrong and what to do. */
export function describeDiagnosis(error: Diagnosis): string {
  switch (error.code) {
    case "anki_not_installed":
      return `It looks like Anki is not installed, or was never opened.\nInstall it from ${ankiPages.download} and open it once`;
    case "anki_connect_missing":
      return `It looks like Anki has no AnkiConnect add-on, which w2d needs.\nIn Anki open Tools → Add-ons → Get Add-ons, enter the code ${ANKI_CONNECT_CODE}, and restart Anki`;
    case "anki_unavailable":
      return error.isLocal
        ? `Anki does not answer at ${error.url}: open it.\nIf it is open, restart it and check that AnkiConnect is turned on in Tools → Add-ons`
        : `${error.detail}\nOpen Anki and check that the AnkiConnect add-on is installed`;
    case "anki_unauthorized":
      return `${error.detail}\nSet the AnkiConnect key in the W2D_ANKI_API_KEY environment variable`;

    case "llm_unauthorized":
    case "llm_rate_limited":
    case "llm_invalid_response":
    case "llm_no_answer":
    case "llm_model_missing":
    case "llm_unavailable":
      return describeLlmError(error);
    case "wrong_answer":
      return `The AI gave a wrong answer, try again: ${error.detail}`;

    case "not_found":
      return `"${error.text}" was not found, check the spelling`;
    case "unclear":
      return `Could not tell what to learn from "${error.text}"`;
    case "wrong_language":
      return `This looks like ${nameOf(error.detected)}, but you are learning ${error.learning.map(nameOf).join(", ")}`;
    case "empty_input":
      return "There is no word to analyze";
    case "skipped":
      return "Nothing was changed";

    case "duplicate":
    case "note_type_mismatch":
    case "rejected":
    case "cancelled":
    case "unanswered":
    case "unexpected":
      return error.detail;
  }
}

function describeLlmError(error: Extract<Diagnosis, { code: `llm_${string}` }>): string {
  const { detail } = error;
  const { name } = providerLabels[error.provider];
  switch (error.code) {
    case "llm_unauthorized": {
      const fix =
        error.keyFrom === "environment"
          ? `Check the key in ${apiKeyVariable(error.provider)}`
          : 'Run "w2d setup" to enter another key';
      return `${name} did not accept the API key: ${detail}\n${fix}`;
    }
    case "llm_rate_limited":
      return `The limit of ${name} is reached: ${detail}\nWait a minute and try again. If it does not help, use another model: --model or "w2d setup"`;
    case "llm_invalid_response":
      return `${name} gave a wrong answer: ${detail}\nTry again, or use a stronger model: --model or "w2d setup"`;
    case "llm_no_answer":
      return error.isLocal
        ? `${name} does not answer at ${error.baseUrl}: ${detail}\nStart ${name} and try again`
        : `No answer from ${name}: ${detail}\nCheck your internet connection. If it works, ${name} may be down: try later`;
    case "llm_model_missing": {
      const install = error.isLocal
        ? `Install it with "ollama pull ${error.model}", or choose`
        : "Choose";
      return `${name} has no model "${error.model}"\n${install} another one: --model or "w2d setup"`;
    }
    case "llm_unavailable":
      return `${name} could not answer: ${detail}\nTry again later`;
  }
}

function nameOf(language: string): string {
  return languageName(language) ?? language;
}
