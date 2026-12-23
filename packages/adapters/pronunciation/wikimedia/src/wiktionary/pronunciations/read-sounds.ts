import type { Accent, Recording, Transcription } from "@w2d/core";
import { DomUtils } from "htmlparser2";
import { childElements, hasClass } from "#wiktionary/page/html-element.ts";
import type { HtmlElement } from "#wiktionary/page/html-element.types.ts";
import { readAccent } from "./read-accent.ts";

/** Not a rhyme such as `-iːl`, and not a part of a word such as `/-tə/`. */
const WHOLE_WORD = /^(?:\/[^-].*[^-]\/|\[[^-].*[^-]\]|\/[^-]\/|\[[^-]\])$/u;

interface Sounds {
  readonly transcriptions: Transcription[];
  readonly recordings: Recording[];
}

/** Collects what a "Pronunciation" section offers, in the order of the page. */
export function readSounds(content: readonly HtmlElement[]): Sounds {
  const sounds: Sounds = { transcriptions: [], recordings: [] };
  for (const element of content) {
    addSounds(element, null, sounds);
  }
  return sounds;
}

function addSounds(element: HtmlElement, outer: Accent | null, sounds: Sounds): void {
  if (hasClass(element, "audiotable")) {
    const player = DomUtils.findOne(({ name }) => name === "audio", [element]);
    const title = player?.attribs["data-mwtitle"];
    if (title) {
      sounds.recordings.push({
        id: title.replaceAll("_", " "),
        accent: readAccent(element) ?? outer,
        synthetic: false,
      });
    }
    return;
  }
  if (hasClass(element, "IPA")) {
    const ipa = DomUtils.textContent(element).trim();
    if (WHOLE_WORD.test(ipa)) {
      sounds.transcriptions.push({ ipa, accent: outer });
    }
    return;
  }

  const isLine = element.name === "li" || element.name === "dd";
  const accent = (isLine ? readAccent(element) : null) ?? outer;
  for (const child of childElements(element)) {
    addSounds(child, accent, sounds);
  }
}
