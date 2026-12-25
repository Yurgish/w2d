# words2deck

## 0.3.0

### Minor Changes

- c1d6fc4: `w2d config model`, `w2d config deck`, and `w2d config audio` change the AI and its model, the deck, or where audio comes from without the whole setup. `w2d config audio --off` turns audio and transcriptions off.
- c1d6fc4: A generated voice (Piper) can say the words that nobody recorded: choose it in `w2d setup` or with `w2d config piper`, listen to it before it is saved, and turn it off with `--off` or `--remove`. A person's recording always wins, and the card marks generated audio as "Synthetic voice".

### Patch Changes

- 3737c45: - New command `w2d format <file>`: your list no longer has to be one word on each line. Write it as you like, e.g. `apple, pear, plum`, `1. apple — яблуко`, or all words in one line, and the AI turns it into one word on each line. It does not change the words themselves. You see the result and choose: add the words, or save them as `<file>.w2d.txt` to fix them first.
  - `w2d add --file` does the same when your list looks like it is in another format: it asks first, and adds nothing you have not seen.
- a4632af: When you add a list, `♪` next to a word shows that its card has audio, and a line at the top explains all the marks. At the end you see which added words have no audio or no transcription, and why.
- c1d6fc4: Each installation sends Wikimedia its own random id, and `w2d setup` asks for an optional email or Wikimedia user name: Wikimedia can then reach you or stop one installation instead of blocking everyone.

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
