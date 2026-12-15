import type { z } from "zod";
import type { NoteField } from "../note/note-fields.ts";
import type { CardOptions } from "./card-options.schema.ts";
import type { CardTemplate } from "./note-type.types.ts";

const PART_OF_SPEECH = ifFilled("PartOfSpeech", " ({{PartOfSpeech}})");

const WORD = lines(
  `<div class="word" dir="auto">{{Word}}${PART_OF_SPEECH}</div>`,
  ifFilled("Reading", '<div class="reading">{{Reading}}</div>'),
  "{{Audio}}",
);

const EXAMPLE = ifFilled(
  "Examples",
  '<div class="block" dir="auto"><b>Example:</b> {{Examples}}</div>',
);

/** HTML of both cards, only with the blocks the user has turned on. */
export function createVocabTemplates(card: z.output<typeof CardOptions>): CardTemplate[] {
  const details = lines(
    definition(card.definitionLang),
    card.forms && extra("Forms"),
    card.synonyms && extra("Synonyms", "syn. "),
    card.antonyms && extra("Antonyms", "ant. "),
    card.notes && extra("Notes"),
    extra("AudioSource"),
  );

  return [
    {
      name: "Forward",
      front: lines(WORD, card.exampleOnFront && EXAMPLE),
      back: answer(
        '<div dir="auto">{{Translation}}</div>',
        !card.exampleOnFront && EXAMPLE,
        details,
      ),
    },
    {
      name: "Reverse",
      // Anki creates no card when its front is empty, so everything depends on AddReverse.
      front: ifFilled("AddReverse", `<div dir="auto">{{Translation}}${PART_OF_SPEECH}</div>`),
      back: answer(WORD, EXAMPLE, details),
    },
  ];
}

function definition(language: "learning" | "native" | "both"): string {
  const native =
    "{{#DefinitionNative}}{{DefinitionNative}}{{/DefinitionNative}}" +
    "{{^DefinitionNative}}{{Definition}}{{/DefinitionNative}}";
  const text = language === "native" ? native : "{{Definition}}";
  return lines(
    ifFilled("Definition", `<div class="block" dir="auto"><b>Definition:</b> ${text}</div>`),
    language === "both" && extra("DefinitionNative"),
  );
}

function extra(field: NoteField, label = ""): string {
  return ifFilled(field, `<div class="extra" dir="auto">${label}{{${field}}}</div>`);
}

function answer(...parts: (string | false)[]): string {
  return lines('<div class="answer">', "{{FrontSide}}", '<hr id="answer">', ...parts, "</div>");
}

/** Anki shows the content only for notes where the field is not empty. */
function ifFilled(field: NoteField, html: string): string {
  return `{{#${field}}}${html}{{/${field}}}`;
}

/** Skips the parts that are turned off. */
function lines(...parts: (string | false)[]): string {
  return parts.filter(Boolean).join("\n");
}
