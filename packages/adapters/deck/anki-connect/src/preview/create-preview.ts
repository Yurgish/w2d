import type { CardLayout } from "#card-layout/card-layout.types.ts";
import { PRESETS } from "#card-layout/presets.ts";
import { createNoteType } from "#note-type/create-note-type.ts";
import type { CardLook } from "#note-type/note-type.types.ts";
import { buildSampleFields } from "./build-sample-fields.ts";
import { PAGE_CSS } from "./page-css.ts";
import { renderCard } from "./render-card.ts";
import { samplesFor } from "./samples/samples-for.ts";

/**
 * A page with the cards of all presets side by side. It works from a file, without scripts.
 * `custom` is one more look next to them; `styles` are the user's own, as on the cards.
 */
export function createPreview(
  language: string,
  { styles, custom }: { readonly styles?: string; readonly custom?: CardLayout | undefined } = {},
): string {
  const samples = samplesFor(language);
  const inputs = samples.map(
    ({ data }, index) =>
      `<input type="radio" name="word" id="word-${index}"${index === 0 ? " checked" : ""}>` +
      `<label for="word-${index}">${data.lemma}</label>`,
  );
  const choice = samples.map(
    (_, index) => `#word-${index}:checked ~ #cards-${index} { display: grid; }`,
  );
  const noteTypes = Object.entries({ ...PRESETS, ...(custom && { yours: custom }) }).map(
    ([title, layout]) => [title, createNoteType(layout, language, styles)] as const,
  );
  const cards = samples.map((sample, index) => {
    const fields = buildSampleFields(sample, language);
    const columns = noteTypes.map(
      ([title, noteType]) => `<div><h2>${title}</h2>${showCards(noteType, fields)}</div>`,
    );
    return `<section id="cards-${index}">${columns.join("")}</section>`;
  });

  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width"><title>words2deck cards</title>',
    `<style>${PAGE_CSS}${choice.join("\n")}</style></head><body>`,
    ...inputs,
    '<input type="checkbox" id="dark"><label for="dark">Dark</label>',
    ...cards,
    "</body></html>",
  ].join("\n");
}

function showCards({ templates, css }: CardLook, fields: Record<string, string>): string {
  return templates
    .map((template) => {
      const { front, back } = renderCard(template, fields);
      if (front === "") {
        return ""; // Anki makes no such card either.
      }
      return `<h3>${template.name}</h3>${isolate(front, css)}${isolate(back, css)}`;
    })
    .join("");
}

/** Each preset has its own styles, which must not reach the page or the other cards. */
function isolate(html: string, css: string): string {
  return (
    '<div class="side"><template shadowrootmode="open">' +
    `<style>${css}</style><div class="card">${html}</div></template></div>`
  );
}
