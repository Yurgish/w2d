# words2deck

## 0.2.1

### Patch Changes

- 86630e1: - `w2d setup` asks which Anki deck to add notes to: a new one, `w2d::English` by default, or one you already have. `w2d add --deck` adds to another deck once.
  - `w2d setup` asks whether to add reversed cards.
  - `w2d config` shows where the settings are and checks them; `--open` opens the file.

## 0.2.0

### Minor Changes

- 37ac708: You can choose several words and phrases of a sentence at once: each one becomes its own note.
- 37ac708: `w2d add --file words.txt` adds many words at once. Questions come at the end, the program waits when the AI reaches its limit, and `w2d add --left` adds the words that were left. How fast to work is in the new setting `llm.limits`.

### Patch Changes

- 37ac708: Words with a capital letter and a recording, like `March`, can be added again: Anki refused the name of their audio file.
- 37ac708: `w2d add` no longer leaves empty lines in the terminal while it works.

## 0.1.0

### Minor Changes

- fbfcc46: First release: `w2d setup`, `w2d add`, and `w2d why`.
