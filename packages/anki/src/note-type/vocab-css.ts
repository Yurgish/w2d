/** Looks like the default Anki style. `.answer` wraps the back side of every card. */
export const VOCAB_CSS = `.card {
  font: 20px/1.5 arial, sans-serif;
  text-align: center;
  color: black;
  background: white;
}
.word { font-weight: bold; }
.block { margin-top: 1.5em; }
.extra { margin-top: 1em; }
.reading, .extra, .example-translation { color: #656d76; font-size: 0.85em; }
ol { display: inline-block; margin: 0; padding-left: 1.5em; text-align: left; }

/* The question shows only the first example, the answer shows all of them. */
.example { display: none; }
.example:first-of-type { display: inline; }
.answer .example:not(:first-of-type) { display: block; margin-top: 0.5em; }
.example-translation { display: none; }

.card.nightMode { color: #e6edf3; background: #1e1e1e; }
.nightMode .reading, .nightMode .extra, .nightMode .example-translation { color: #9198a1; }
`;

/** Goes after the main styles. The question never shows translations. */
export const EXAMPLE_TRANSLATION_CSS = `
.answer .example-translation { display: block; }
`;
