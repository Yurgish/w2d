import type { CardLayout } from "#card-layout/card-layout.types.ts";
import { PRESETS } from "#card-layout/presets.ts";
import { createNoteType } from "#note-type/create-note-type.ts";
import { buildSampleFields } from "./build-sample-fields.ts";
import { PAGE_CSS } from "./page-css.ts";
import { renderCard } from "./render-card.ts";
import type { Sample } from "./samples/sample.types.ts";
import { samplesFor } from "./samples/samples-for.ts";

/** A page with the cards of all presets side by side. It works from a file, without scripts. */
export function createPreview(language: string): string {
  const samples = samplesFor(language);
  const inputs = samples.map(
    ({ data }, index) =>
      `<input type="radio" name="word" id="word-${index}"${index === 0 ? " checked" : ""}>` +
      `<label for="word-${index}">${data.lemma}</label>`,
  );
  const choice = samples.map(
    (_, index) => `#word-${index}:checked ~ #cards-${index} { display: grid; }`,
  );
  const cards = samples.map(
    (sample, index) => `<section id="cards-${index}">${showPresets(sample, language)}</section>`,
  );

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

function showPresets(sample: Sample, language: string): string {
  return Object.entries(PRESETS)
    .map(([name, layout]) => `<div><h2>${name}</h2>${showCards(layout, sample, language)}</div>`)
    .join("");
}

function showCards(layout: CardLayout, sample: Sample, language: string): string {
  const { templates, css } = createNoteType(layout, language);
  const fields = buildSampleFields(sample, language);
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
