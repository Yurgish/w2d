/**
 * No colours: the text and the background belong to the theme of Anki. What is less important
 * is smaller.
 */
export const CARD_CSS = `
.card {
  max-width: 34em;
  margin: 0 auto;
  padding: 1.25em 1em 2em;
  box-sizing: border-box;
  font: 20px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  text-align: center;
  overflow-wrap: break-word;
}
.card img { max-width: 100%; }
.card hr { width: 100%; margin: 1.5em 0; border: 0; border-top: 1px solid; }
 
/* The question: one big line, small details right under it. */
.block-word, .block-translation { font-size: 1.7em; font-weight: 700; line-height: 1.25; text-wrap: balance; }
.block-translation ol { display: inline-block; margin: 0; padding-left: 1.4em; text-align: left; }
.block-translation li + li { margin-top: 0.25em; }
.block-partOfSpeech, .block-reading { display: inline-block; margin: 0.35em 0.4em 0; font-size: 0.85em; }
.block-audio { margin-top: 0.6em; }
.replay-button svg { width: 32px; height: 32px; }
.block-example { margin-top: 1.25em; font-style: italic; }
.block-example > :not(.question-example) { display: none; }
.block-example > .question-example + .question-example { margin-top: 0.5em; }
 
/* The meanings: the text is on the left, but the whole column is in the middle. */
.senses { width: fit-content; max-width: 100%; margin: 0 auto; text-align: left; counter-reset: sense; }
.unfold { display: none; margin-bottom: 0.6em; font-size: 0.85em; }
.sense { display: flex; gap: 0.4em; counter-increment: sense; }
.sense + .sense { margin-top: 1.5em; }
.sense::before { flex: none; min-width: 1.2em; content: counter(sense) "."; font-weight: 700; line-height: 1.43; }
.sense:only-child { text-align: center; }
.sense:only-child::before { display: none; }
.sense-body { display: flex; flex: 1; flex-direction: column; gap: 0.4em; min-width: 0; }
.sense-body > * { display: none; }
.sense-head { font-size: 1.1em; line-height: 1.3; text-wrap: balance; }
.part-translation { font-weight: 700; }
.part-preposition, .part-partOfSpeech { margin-left: 0.3em; font-size: 0.8em; }
.sense:only-child .part-preposition { display: none; }
.senses:not(.mixed-pos) .part-partOfSpeech { display: none; }
.part-synonyms, .part-antonyms, .part-register { font-size: 0.85em; }
.part-examples { font-style: italic; }
.example + .example { margin-top: 0.5em; }
.sense:not(:only-child) .example:not(:first-child) { display: none; }
.part-exampleTranslation { display: none; font-size: 0.85em; font-style: normal; }
 
/* Around the meanings: smaller. The forms belong to the word when they are above. */
.block-forms, .block-context, .block-notes { margin-top: 1.75em; font-size: 0.85em; }
.block-forms:has(~ .block-senses) { margin-top: 0.6em; }
[class^="block-"] + .block-senses { margin-top: 1.25em; }
.block-senses ~ .block-reading, .block-senses ~ .block-partOfSpeech { margin-top: 1.25em; }
.block-image { margin-top: 1.25em; }
.block-context { font-style: italic; }
.credits { margin-top: 0.4em; font-size: 0.65em; }
.credits summary, .unfold summary { cursor: pointer; }
.unfold summary::after { content: "\\a0 ▾"; }
.unfold[open] summary::after { content: "\\a0 ▴"; }
.credits summary, .example summary, .unfold summary { list-style: none; }
.credits summary::-webkit-details-marker, .example summary::-webkit-details-marker, .unfold summary::-webkit-details-marker { display: none; }
 
@media (max-width: 480px) {
  .card { padding: 1em 1em 1.5em; font-size: 18px; }
  .block-word, .block-translation { font-size: 1.5em; }
  .replay-button svg { width: 40px; height: 40px; }
}
`;
