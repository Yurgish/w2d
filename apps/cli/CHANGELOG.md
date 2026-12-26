# words2deck

## 0.4.1

### Patch Changes

- e78e008: **Add what you just copied: `w2d add --clipboard`**
  
  Before, you had to type or paste a word and its sentence into the terminal, and quotes in the sentence could break the command. Now copy the text anywhere and run:
  
  ```bash
  w2d add --clipboard          # a word, a sentence, or a list you copied
  w2d add trial --clipboard    # the word "trial", with the sentence you copied
  ```
  
  You see what was copied. If it looks like a password or a link, or is very long, w2d asks before it sends anything to the AI. [More about it](https://github.com/Yurgish/w2d/blob/words2deck@0.4.1/apps/cli/docs/commands.md#from-the-clipboard)

## 0.4.0

### Minor Changes

- dd50e52: **New cards: each meaning has its own explanation and examples**
  
  Before, a word with several meanings had all translations in one place and all examples in another, so it was hard to see what belongs together. Now they are side by side:
  
  ```text
  bank
  
  1. берег
     the land along the side of a river
     We sat on the river bank.
  
  2. банк
     a place where people keep their money
     I need to go to the bank.
  ```
  
  New words get the new cards by themselves. The cards you already have keep their old look. What the new ones show is up to you: see `w2d config cards` below.
- d2460b1: **Choose what is on your cards: `w2d config cards`**
  
  Just starting, or already reading books? Pick a ready look for your level, or choose yourself what each side shows. You see the cards in your browser before you decide.
  
  ```bash
  w2d config cards             # look at the cards and choose
  w2d config cards beginner    # everything is explained in your language
  w2d config cards advanced    # only in the language you learn
  w2d config cards --undo      # bring the old look back
  ```
  
  It also changes the new cards you have already made. Only words like "noun" stay in the old language there: `w2d migrate` below updates them. [All the looks](https://github.com/Yurgish/w2d/blob/words2deck@0.4.0/apps/cli/docs/settings.md#presets)
- dd50e52: **Update the notes you already have: `w2d migrate`**
  
  Words like "noun" are written into a note when you add it, so another look from `w2d config cards` does not change their language. This command does, without AI. You see what will change before you agree:
  
  ```text
  $ w2d migrate
  25 of 25 notes in the deck "German" are out of date
  
  For example, "Haus", PartOfSpeech:
    now:   Nomen
    after: іменник
  ```
  
  Your reviews and everything you edited in Anki stay. Changed your mind? `w2d migrate --undo` brings the old texts back. It is for the new cards only: notes made before version 0.4 stay as they are. When a later version of w2d writes notes in a better way, the same command will update yours. [More about it](https://github.com/Yurgish/w2d/blob/words2deck@0.4.0/apps/cli/docs/commands.md#w2d-migrate)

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
