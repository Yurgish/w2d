# words2deck (w2d)

Turns words, phrases, or a word in context into Anki notes: translation, part of speech, meanings, examples, pronunciation, and an optional reversed card. Uses a local or cloud AI of your choice.

Early development: the CLI adds one word at a time to Anki.

## Requirements

- Node.js 24 (see `.nvmrc`)
- pnpm 10, via corepack: `corepack enable`

## Commands

```bash
pnpm install
pnpm build        # build all packages (Turborepo)
pnpm test         # run tests
pnpm typecheck    # type-check all packages
pnpm lint         # Biome: lint + format check, then Oxlint: rules that need types
pnpm lint:fix     # the same, but Biome applies safe fixes and formatting
pnpm evals        # check a real AI model on test words; needs W2D_GEMINI_API_KEY in .env
pnpm evals pronunciation   # check what we take from Wikimedia; no AI and no key
pnpm evals heteronyms      # check that the AI gives each meaning its own pronunciation
pnpm dev          # the CLI with its own settings in .sandbox/ and the Anki deck "w2d-test"
pnpm dev:reset    # delete that deck with its cards, settings, and log
```

In evals, `--only <text>` runs some of the words. `known` marks a problem that we know about; `FIXED` means that it is gone, so remove `knownProblem` from the case.

## Development mode

`pnpm dev` is the same program as `w2d`, but it keeps its data apart, so you can try things without touching your own settings and cards:

|                               | `w2d`                                   | `pnpm dev`                   |
| ----------------------------- | --------------------------------------- | ---------------------------- |
| Settings, log                 | `%APPDATA%\w2d\` or `~/.config/w2d/`    | `.sandbox/w2d/` in this repo |
| Anki deck                     | `words2deck::en-uk`, or the one you set | always `w2d-test`            |
| After a change in `packages/` | needs `pnpm build`                      | builds by itself             |

The AI key, the Anki collection, the note type, and the media folder are the same for both.

```bash
pnpm dev add bow             # any arguments of w2d; the first run starts setup
pnpm dev why bow             # reads the log of the sandbox; `w2d why` reads your own
pnpm dev:reset               # delete config, log, and deck, without asking
pnpm dev:reset log deck      # only the named parts
```

`deck` deletes `w2d-test` with all its cards, so Anki must be open. No other deck can be deleted this way.

**Audio files are not deleted.** Anki has one media folder for all decks, and a card in your own deck may use the same file. To remove the files that no card uses, open Tools → Check Media in Anki. It lists all unused files of the collection, not only ours, so look through the list first.

## CLI

Needs Anki running with the [AnkiConnect](https://ankiweb.net/shared/info/2055492159) add-on, and a Gemini API key or [Ollama](https://ollama.com).

```bash
pnpm install && pnpm build
npm install --global ./apps/cli     # once; `pnpm link --global` fails on Windows across drives

w2d setup                           # languages, AI, model, and API key; run it again to change them
w2d add ordeal                      # one word
w2d add bank --context We sat on the river bank
w2d add give up --provider ollama --model gemma3
w2d why bow                         # how the word was added, or why it was not
```

`--context` takes everything up to the next flag, so put it after the word. Quotes are needed only if the sentence has characters that are special in your shell: `'`, `"`, `&`, `|`, `>`, `$`, `;`.

`w2d --help` shows examples and the environment variables. `--provider` and `--model` belong to `add`. Without linking: `node apps/cli/src/index.ts`. Run `pnpm build` again after a change in `packages/`.

`w2d setup` checks the API key and saves it in the keychain of the system: Windows Credential Manager, macOS Keychain, or Secret Service on Linux (GNOME Keyring, KWallet). The variable `W2D_GEMINI_API_KEY`, in the environment or in `.env` at the root of this repo, wins over the saved key; use it where there is no keychain.

At the end, setup checks Anki. If it does not answer, setup tells whether Anki is missing, has no AnkiConnect, or is only closed, and can open the page to install it from. The settings are saved in any case.

When the AI fails, `w2d add` tells whether the key is wrong, the limit is reached, the model does not exist, or there is no connection, and what to do about it.

If there are no settings yet, `w2d add` starts the setup itself. The settings are in `%APPDATA%\w2d\config.json` on Windows, or `~/.config/w2d/config.json` (`$XDG_CONFIG_HOME`) elsewhere; setup changes only what it asks about and keeps the rest of the file. Only `profile` is required:

```json
{
  "profile": { "nativeLang": "uk", "learningLang": "en" },
  "llm": { "provider": "gemini", "model": "gemini-3.5-flash-lite" },
  "anki": { "deck": "words2deck::en-uk", "url": "http://127.0.0.1:8765" },
  "note": { "addReverse": true },
  "cards": { "definitionLang": "learning", "synonyms": true },
  "pronunciation": { "sources": ["wikimedia"], "sourcesByLanguage": {}, "transcription": "simple" },
  "log": { "limit": 500 }
}
```

- `W2D_PROVIDER`, `W2D_MODEL`, and `W2D_ANKI_DECK` override the file, and the flags `--provider` and `--model` override the first two. `W2D_ANKI_API_KEY` is the AnkiConnect key, if you set one.
- `cards` is used only when the note type is created in Anki: changing it does not update an existing note type yet.
- `pronunciation`: audio and transcriptions come from dictionaries, not from the AI. `sources` go in the order of priority, and an empty list turns them off; `sourcesByLanguage`, e.g. `{ "en": [] }`, replaces the list for a language. `transcription` is `simple` (`/…/`), `detailed` (`[…]`), or `both`. The words you add are sent to Wikimedia.
- The accent comes from `learningLang`: `en` means American, use `en-GB` for British. If there is no recording in it, another one is taken, and the CLI and the card name its accent.
- `log.limit` is how many attempts to keep in `log.jsonl` next to `config.json`, or 0 to turn the log off. `w2d why <word>` shows every attempt with the word: answers of the AI, all pronunciations that were found, your answers, and errors; without a word it shows the last attempt. The file has your words and sentences as plain text, and never API keys: delete it to clear the log.
- If the word is already in the deck, you choose: add a separate note, replace the old one, or do nothing. Replacing writes the new content into the old note, so the review history stays; your picture, your tags, and the reversed card stay too, but your edits of other fields are lost. The old content is saved in `log.jsonl` (`replaced`), unless the log is off. Close the note in the Anki browser first: while it is open there, Anki may not let it change.
- One card has one pronunciation. If the meanings of a word sound different (`bow`), you choose which cards to add; with `--context` there is usually one meaning, so there is no question. An old note with another pronunciation is not a duplicate.
- The exit code is 0 if every note was added or replaced, otherwise 1.

## Commits

One line, no description, following [Conventional Commits](https://www.conventionalcommits.org):

```
type(scope): subject
```

- **scope**: the package name without `@w2d/`, e.g. `core`. Leave it out for repo-wide changes.
- **subject**: English, lower case, imperative ("add", not "added"), no full stop. The whole line is at most 100 characters.
- **type**:

| Type       | Use for                         | Example                                        |
| ---------- | ------------------------------- | ---------------------------------------------- |
| `feat`     | New behavior                    | `feat(core): add input normalization`          |
| `fix`      | Bug fix                         | `fix(core): keep leading dot`                  |
| `refactor` | Code change, same behavior      | `refactor(core): group source files by folder` |
| `test`     | Tests only                      | `test(core): cover empty input`                |
| `docs`     | Documentation only              | `docs: describe commit messages`               |
| `ci`       | GitHub Actions, git hooks       | `ci: cache pnpm store`                         |
| `chore`    | Dependencies, configs, the rest | `chore: update biome`                          |

A PR is merged with a squash, so its title becomes the commit in `main` and follows the same rules. CI checks it.

One commit is one logical change. If the subject needs an "and", consider splitting it.

Git hooks, installed by `pnpm install`, check the message and format staged files with Biome. CI runs the same checks plus type-check, tests, and build.

## Layout

```
apps/       clients (CLI, desktop, browser extension, Anki add-on) and evals
packages/   core (domain, ports, use cases) and adapters/<port>/<technology>
```

In every package `src/index.ts` only exports (in an app it is the entry point), and the code lives in one folder per topic. `apps/cli/src` groups these folders by role: `commands/`, `composition/`, `adapters/`, `present/`, `shared/`. The file name says what is inside:

| File               | Contents                                                        |
| ------------------ | --------------------------------------------------------------- |
| `<name>.schema.ts` | Zod schema and the type inferred from it                        |
| `<name>.types.ts`  | Interfaces and types only, no runtime code                      |
| `<name>.port.ts`   | Port interface with its request and error types (`core/ports`)  |
| `<verb-noun>.ts`   | One main function named like the file, with its private helpers |
| `<name>.ts`        | Data or an object, e.g. presets or a prompt                     |
| `<file>.test.ts`   | Test, next to the code it covers                                |

- When a folder has more than 6-7 files (tests not counted), check whether it holds several topics, and if so, split it into subfolders. If all files serve one thing, it stays as it is.
- Names are in kebab-case. Topic folders have no `index.ts`, and there is no shared `types.ts` for a whole package.
- An exported type does not live in the same file as a function. A type derived from a value (`z.infer`, `keyof typeof`) stays next to that value. A type used only inside one file stays there.
- Tiny related functions may share a file, e.g. `shared/result.ts`.
- A class, if one is needed, gets its own file.
