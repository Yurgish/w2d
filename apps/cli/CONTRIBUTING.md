# Contributing to the CLI

The rules for the whole repo: [CONTRIBUTING.md](../../CONTRIBUTING.md). The structure of the CLI: [ARCHITECTURE.md](ARCHITECTURE.md).

Run the commands at the root of the repo. Tests of the CLI alone: `pnpm --filter words2deck test`.

## Development mode

`pnpm dev:cli` is the same program as `w2d`, but it keeps its data apart, so you can try things without touching your own settings and cards:

|                            | `w2d`                                | `pnpm dev:cli`               |
| -------------------------- | ------------------------------------ | ---------------------------- |
| Settings, log, left words  | `%APPDATA%\w2d\` or `~/.config/w2d/` | `.sandbox/w2d/` in this repo |
| Anki deck                  | the one you chose in setup           | `w2d-test`, unless `--deck`  |
| Note type                  | `words2deck English`                 | `words2deck English (dev)`   |
| After a change in the code | needs `pnpm build`                   | works at once                |

The AI key, the Anki collection, and the media folder are the same for both. `src/dev/sandbox.ts` sets the environment variables that make the difference; `W2D_NOTE_TYPE_SUFFIX` is only for development, so it is not in the docs for users.

```bash
pnpm dev:cli add bow             # any arguments of w2d; the first run starts setup
pnpm dev:cli why bow             # reads the log of the sandbox; `w2d why` reads your own
pnpm dev:cli:reset               # delete config, log, left words, and deck, without asking
pnpm dev:cli:reset log deck      # only the named parts
```

`deck` deletes `w2d-test` with all its cards, so Anki must be open. No other deck can be deleted this way.

**Audio files are not deleted.** Anki has one media folder for all decks, and a card in your own deck may use the same file. To remove the files that no card uses, open Tools → Check Media in Anki. It lists all unused files of the collection, not only ours, so look through the list first.

## Look of the cards

```bash
pnpm dev:cards       # German sample words
pnpm dev:cards en    # English ones
```

It opens a page with the cards of all presets side by side; at the top you choose the word and the background. It needs neither Anki nor the AI.

After a change of the templates or the styles:

1. Update their hash in the tests: `pnpm build`, then `pnpm exec vitest run -u` in `packages/adapters/deck/anki-connect`. If the change is ready for a release, raise `TEMPLATE_VERSION` too.
2. See it on real cards: `pnpm dev:cli config cards --apply` updates the note type `(dev)`, so your own cards stay as they are.

A browser does not show what the apps of Anki do with our HTML, so after a change of the markup or the styles look at it there too, also on a phone. Next to the page, in `.sandbox/cards/`, there is one finished card:

1. In Anki open Tools → Manage Note Types → Add → Clone: Basic, then Cards.
2. Paste `front.html`, `back.html`, and `style.css` into the front, the back, and the styling.
3. Add a note of this type with any text and look at it with the light and the dark theme.
4. Delete the note and the note type.

## Checks of a list of words

Adding a list must not lose a word, add it twice, or go over a limit, so it has tests of its own besides the usual ones:

- `add-words.simulation.test.ts` in `packages/core`: 500 random lists in virtual time. A failure names its seed; the same seed repeats the same list.
- `src/dev/list-check/`: the real program in its own process with a fake AI and a fake Anki. It reaches limits, loses Anki, and gets killed in the middle.

They cannot show how good the answers are, what the real limits do, and whether the questions are clear. For this, add the hard words to the test deck in a terminal and answer the questions:

```bash
pnpm dev:cli add --file apps/cli/src/dev/list-check/hard-words.txt
```

| Words                   | What to expect                                     |
| ----------------------- | -------------------------------------------------- |
| `recieve`, `definately` | A question about the spelling                      |
| `She turned down…`      | A question which phrase to learn                   |
| `bow`, `lead`           | A question which pronunciations to add             |
| `bank` twice            | Two meanings: the second is added after a question |
| `Polish` and `polish`   | Two different notes                                |
| `easy come, easy go`    | One idiom, the comma does not divide it            |
| `blorft`                | Not found                                          |
| `Häuser`                | In another language, if you do not learn German    |
| `went`, `women`, `mice` | Notes for `to go`, `woman`, `mouse`                |

Then try these:

1. Run the same command again: almost everything is already in the deck, and no note is doubled.
2. Press Ctrl+C in the middle of a new list, then run `pnpm dev:cli add --left`.
3. Press Esc on a question: the word must stay for `--left`.
4. Close Anki in the middle: the list must stop and name the reason.

## The npm package

The CLI is published as one file: `tsdown` puts our code and the libraries together, also from `src/`. A library goes to `devDependencies`; only what cannot be in the file, like a native module, goes to `dependencies`.

`pnpm test:package` packs the CLI, installs it in an empty folder, and starts it.

To have `w2d` from this repo instead of npm, run `pnpm build` and once `npm install --global ./apps/cli` (`pnpm link --global` fails on Windows across drives).

## User documentation

- `README.md` is also the page of the package on npm: what the CLI does and how to start. Its links are full addresses, because npm does not have the other files.
- `docs/commands.md` and `docs/settings.md` have every option. A change of a command, a flag, or a setting changes them in the same PR.
