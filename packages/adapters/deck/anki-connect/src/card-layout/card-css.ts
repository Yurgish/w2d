/**
 * No colours: the text and the background belong to the theme of Anki. What is less important
 * is smaller.
 */
export const CARD_CSS = `
.card { font: 20px/1.5 arial, sans-serif; text-align: center; }
.card img { max-width: 100%; }
.block-word, .block-translation { font-size: 1.5em; font-weight: bold; line-height: 1.3; }
.block-partOfSpeech, .block-reading, .block-forms, .block-notes { font-size: 0.85em; }
.block-example, .block-context, .block-forms, .block-notes, .block-image { margin-top: 1em; }
.block-context { font-size: 0.85em; font-style: italic; }
.block-translation ol { display: inline-block; margin: 0; padding-left: 1.5em; text-align: left; }
.credits { font-size: 0.6em; }
.credits summary, .part-exampleTranslation summary { cursor: pointer; list-style: none; }

.block-example > :not(.question-example) { display: none; }
.part-exampleTranslation { display: none; font-size: 0.85em; }

.senses { max-width: 32em; margin: 0 auto; text-align: left; counter-reset: sense; }
.block-senses { margin-bottom: 1em; }
.sense { display: flex; gap: 0.6em; margin-top: 0.8em; counter-increment: sense; }
.sense::before { content: counter(sense); font-weight: bold; }
.sense:only-child::before { display: none; }
.sense-body { display: flex; flex: 1; flex-direction: column; min-width: 0; }
.sense-body > * { display: none; }
.part-translation { font-weight: bold; }
.part-synonyms, .part-antonyms, .part-register { font-size: 0.85em; }
.sense:not(:only-child) .example:not(:first-child) { display: none; }

.answer.reverse .sense:only-child .part-translation { display: none; }
`;
