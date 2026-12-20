# Commands

`w2d --help` and `w2d <command> --help` show the same options in the terminal. Anki must be open for `add`.

## `w2d add <text>`

Analyzes one word or phrase and adds it to Anki.

```bash
w2d add ordeal
w2d add give up
w2d add bank --context We sat on the river bank
w2d add ordeal --provider ollama --model gemma3
```

| Option                        | Meaning                                                        |
| ----------------------------- | -------------------------------------------------------------- |
| `-c, --context <sentence...>` | The sentence the word was taken from: the AI picks its meaning |
| `-p, --provider <name>`       | The AI for this word: `gemini` or `ollama`                     |
| `-m, --model <name>`          | The model for this word                                        |

`--context` takes everything up to the next flag, so put it after the word. Quotes are needed only if the sentence has characters that are special in your shell: `'`, `"`, `&`, `|`, `>`, `$`, `;`.

If there are no settings yet, `add` starts `w2d setup` first.

The exit code is 0 if every note was added or replaced, otherwise 1.

### The word is already in the deck

You choose: add a separate note, replace the old one, or do nothing.

Replacing writes the new content into the old note. The review history, your picture, your tags, and the reversed card stay, but your edits of other fields are lost. The old content is saved in the [log](settings.md#log), unless the log is off. Close the note in the Anki browser first: while it is open there, Anki may not let it change.

### The word has several pronunciations

One card has one pronunciation. If the meanings of a word sound different, like `bow`, you choose which cards to add. With `--context` there is usually one meaning, so there is no question. An old note with another pronunciation is not a duplicate.

## `w2d setup`

Asks for your languages, the AI, its API key, and the model. Run it again to change them: it changes only what it asks about and keeps the rest of the [settings](settings.md).

The API key is checked and saved in the [keychain of the system](settings.md#api-key).

At the end, setup checks Anki. If Anki does not answer, it tells whether Anki is missing, has no AnkiConnect, or is only closed, and can open the page to install it from. The settings are saved in any case.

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
