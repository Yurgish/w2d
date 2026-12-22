# Commands

`w2d --help` and `w2d <command> --help` show the same options in the terminal. Anki must be open for `add`.

## `w2d add <text>`

Analyzes a word or a phrase and adds it to Anki. For many words at once, see [a list of words](#a-list-of-words).

```bash
w2d add ordeal
w2d add give up
w2d add bank --context We sat on the river bank
w2d add --file words.txt
w2d add ordeal --provider ollama --model gemma3
w2d add ordeal --deck "Phrasal verbs"
```

| Option                        | Meaning                                                        |
| ----------------------------- | -------------------------------------------------------------- |
| `-c, --context <sentence...>` | The sentence the word was taken from: the AI picks its meaning |
| `-f, --file <path>`           | Add a list of words; `-` reads what another program gives      |
| `--left`                      | Add the words that are left from earlier lists                 |
| `--parallel <number>`         | How many words of a list to work on at once                    |
| `-p, --provider <name>`       | The AI for this time: `gemini` or `ollama`                     |
| `-m, --model <name>`          | The model for this time                                        |
| `-d, --deck <name>`           | The Anki deck for this time; Anki creates it if there is none  |

`--context` takes everything up to the next flag, so put it after the word. Quotes are needed only if the sentence has characters that are special in your shell: `'`, `"`, `&`, `|`, `>`, `$`, `;`.

If there are no settings yet, `add` starts `w2d setup` first.

The exit code is 0 if every note was added or replaced, otherwise 1. In a list, a word that is already in the deck is not a failure.

### A list of words

Write each word or phrase on its own line, in a text file in UTF-8. A sentence it was taken from goes after `|`:

```text
ordeal
give up
bank | We sat on the river bank
```

```bash
w2d add --file words.txt
```

Each finished word gets a line at once: added, already in the deck, or why not. Under the lines you see which words are being worked on now. Anki has the note as soon as its line appears.

Your file is never changed. Empty and repeated lines are skipped.

- **Questions come at the end.** First all clear words are added. Then you answer about the others: a typo, several pronunciations, a new meaning of a word from the deck.
- **A word that is already in the deck** with the same meaning is skipped without a question. To replace its note, add this word alone.
- **When the AI reaches its limit**, the program waits and goes on by itself. If that does not help, or Anki is closed, it stops. How long to wait and how many words to work on at once is in the [settings](settings.md#limits).

Nothing is lost after a stop, Esc or Ctrl+C, or a question without an answer: the words that were not added are saved, and the next command goes on with them:

```bash
w2d add --left
```

A new list does not wait for them. The program only reminds you that they are still there. They are in `left.jsonl` next to the [settings](settings.md): delete the file if you do not need them.

If the list comes from another program (`--file -`), there is nobody to answer the questions. Answer them later with `--left`.

### A sentence

Without `--context`, a whole sentence is something to learn from. If it has several useful words or phrases, you choose as many as you want with Space, and then press Enter. Each one becomes its own note with the sentence as an example. If one of them fails, none is added, so you can simply try again.

### The word is already in the deck

You choose: add a separate note, replace the old one, or do nothing.

Replacing writes the new content into the old note. The review history, your picture, your tags, and the reversed card stay, but your edits of other fields are lost. The old content is saved in the [log](settings.md#log), unless the log is off. Close the note in the Anki browser first: while it is open there, Anki may not let it change.

### The word has several pronunciations

One card has one pronunciation. If the meanings of a word sound different, like `bow`, you choose which cards to add. With `--context` there is usually one meaning, so there is no question. An old note with another pronunciation is not a duplicate.

## `w2d setup`

Asks for your languages, the AI, its API key, the model, whether to add reversed cards, and the Anki deck. Run it again to change them: your answers are suggested, and it changes only what it asks about and keeps the rest of the [settings](settings.md).

The API key is checked and saved in the [keychain of the system](settings.md#api-key).

Then setup checks Anki. If Anki does not answer, it tells whether Anki is missing, has no AnkiConnect, or is only closed, and can open the page to install it from. The other answers are saved in any case.

The deck comes last. You choose a new deck, `w2d::English` if you learn English, or one you already have in Anki. If Anki does not answer, you type the name. `::` puts a deck inside another one. Press Esc to keep the deck you had.

## `w2d config`

Shows where the [settings](settings.md) file is and checks it. In Windows Terminal, VS Code, iTerm2, and GNOME Terminal you can click the path.

```bash
w2d config
w2d config --open
```

| Option       | Meaning                                        |
| ------------ | ---------------------------------------------- |
| `-o, --open` | Also open the file in your program for `.json` |

If the file has a mistake, it says which one, and the exit code is 1. `--open` opens it anyway, so you can fix it.

## `w2d why [text]`

Explains how a word was added, or why it was not: answers of the AI, all pronunciations that were found, your answers, and errors. With a word it shows every attempt to add it, without a word the last attempt.

```bash
w2d why
w2d why bow
w2d why bow --details
```

| Option      | Meaning                                                      |
| ----------- | ------------------------------------------------------------ |
| `--details` | Also show the original errors and the full answers of the AI |

It reads the [log](settings.md#log), so it knows nothing about words that were added while the log was off.
