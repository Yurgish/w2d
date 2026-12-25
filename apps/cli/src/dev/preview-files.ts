import { createPreview, createTestCard } from "@w2d/deck-anki-connect";

/** By name. The page is for a browser, the rest is one card to paste into a note type of Anki. */
export function previewFiles(language: string) {
  const { front, back, css } = createTestCard(language);
  return {
    "preview.html": createPreview(language),
    "front.html": `{{Front}}\n${front}`,
    "back.html": back,
    "style.css": css,
  };
}
