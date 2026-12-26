# Architecture of the CLI

The packages around it: [ARCHITECTURE.md](../../ARCHITECTURE.md). In `src/` folders are grouped by role:

| Folder             | What is there                                                                                                                                                                                                           | May import                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `index.ts`         | Puts the program together, catches unexpected errors                                                                                                                                                                    | everything                                                 |
| `commands/<name>/` | One command: its flags and its scenario; `add/request/` finds out what to add: a word, a list, the clipboard, or a picture; `add/format/` also has `w2d format`, which is the same scenario with the division always on | its own files, `adapters/`, `present/`, `shared/`          |
| `composition/`     | Reads the environment, creates adapters, finds out the cause of an error                                                                                                                                                | everything except `index.ts` and `dev/`                    |
| `adapters/`        | What only the CLI needs: terminal, log, config file, key lookup                                                                                                                                                         | `present/`, `shared/`                                      |
| `present/`         | Typed data to text, no I/O: `add-result/` for `w2d add`, `add-list/` for its lists, `attempt/` for `w2d why`, `errors/`, the rest is shared                                                                             | `shared/`, `*.schema.ts` and `*.types.ts` from `adapters/` |
| `shared/`          | Types and small functions for all of them                                                                                                                                                                               | no other folder                                            |
| `testing/`         | Stubs for tests                                                                                                                                                                                                         | types from any folder                                      |
| `dev/`             | Scripts behind `pnpm dev:cli` and `dev:cli:reset`; `package/`: the build and check of the npm package; `list-check/`: the program against a fake AI and Anki; `cards-check/`: the look of the cards in a fake Anki      | everything                                                 |

## Rules

- **A new command** is a folder in `commands/` and a line in `create-program.ts`. It does not import another command or `composition/`: `index.ts` gives it ready functions.
- A subfolder of a command does not import from its parent. It declares the types that it needs, like `setup/provider/provider.types.ts`.
- **Adapters of other packages** are created and called only in `composition/`. Their schemas, ids, constants, and types can be imported anywhere.
- **`process`** is used only in `composition/`, `index.ts`, `dev/`, `create-terminal.ts`, and `show-output.ts`.
- **The program is one file** for users (`tsdown.config.ts`), so it must not look for files next to its code.
- **`@clack/prompts`** is used only in `create-terminal.ts` and `show-output.ts`.
- **Text for the user** lives in `present/`, `commands/setup/`, `adapters/terminal/`, and the descriptions in `*.command.ts`.

`biome.json` checks all of them except the one about text. There an override with `noRestrictedImports` replaces the earlier ones, so each repeats the full list.

## The way of an error

```
core addWord → diagnose (composition/) → log → text (present/errors/) → show-output.ts
```

Errors carry data, not text, until they are shown:

- `Diagnosis` (`shared/diagnosis.schema.ts`): why a word was not added. It is made before writing to the log, so `w2d why` shows the cause as it was at that moment.
- `CliError` (`shared/cli-error.types.ts`): problems of the CLI itself with settings, the key, the log, or the terminal.

## A list of words

```
commands/add/format/ → core formatList, only if lines look like several words and the user agrees
commands/add/list/   → core addWords (order, questions at the end) → recordAttempt for each word
                       core paceLlm (pauses at the limit of the AI)
```

`find-mixed-lines.ts` (`adapters/word-list/`) only guesses, so `add --file` asks before the AI divides the list. What the AI made of it is shown and then added or saved next to the list as `<name>.w2d.txt`: it is not kept anywhere else, because the words go to `left.jsonl` anyway.

`sort-result.ts` decides from a `Diagnosis` whether to stop, to keep the word for `--left`, or to give it up. Words that are left are in `left.jsonl` (`adapters/left-words/`): the whole list is written before the first word, and a line is added for each finished one. The file is only appended to, so it survives Ctrl+C and a second window.

## The look of the cards

`load-deck-settings.ts` (`composition/anki/`) is the only place that makes the note type out of the settings and `cards.css`, so `add` and `config cards` always mean the same look.

The styles end with a line that has the version and the hash of the look. By it `checkNoteType` tells an old look, which can be replaced, from one that the user edited. `open-cards.ts` (`composition/cards/`) is the only way to change the look, and it writes a backup first (`adapters/card-backups/`): if this fails, nothing changes in Anki.

## Old notes

`w2d migrate` writes the fields of a note again from the data inside it. What is out of date is decided by `compareNote`, and what to bring back by `restoreNote`: both are pure functions of `deck/anki-connect`. A field whose hash is not the one that we wrote was edited by the user, so neither of them touches it.

Before the first change there are two copies in `migrate-backups` (`adapters/note-backups/`): the old fields, which `--undo` reads, and the deck as `.apkg`, only for an import by hand. If one of them fails, nothing changes in Anki. Both directions write through `write-notes.ts`, which stops at the first problem; the next run finds by itself what is left.

## The log

Every attempt to add a word is a line of JSON in `log.jsonl` (`adapters/attempt-log/attempt.schema.ts`). The log watches the dependencies of `addWord` from outside (`watch-deps.ts`), so the core knows nothing about it. Lines of another version are skipped.
