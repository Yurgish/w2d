# Contributing

How the code is divided into packages: [ARCHITECTURE.md](ARCHITECTURE.md).

## Requirements

- Node.js 24 (see `.nvmrc`)
- pnpm 10, via corepack: `corepack enable`

## Commands

```bash
pnpm install
pnpm build        # build all packages (Turborepo)
pnpm test         # run tests
pnpm test:package # pack the CLI, install it in an empty folder, and start it
pnpm typecheck    # type-check all packages
pnpm lint         # Biome: lint + format check, then Oxlint: rules that need types
pnpm lint:fix     # the same, but Biome applies safe fixes and formatting
pnpm evals        # check a real AI model on test words; needs W2D_GEMINI_API_KEY in .env
pnpm evals pronunciation   # check what we take from Wikimedia; no AI and no key
pnpm evals heteronyms      # check that the AI gives each meaning its own pronunciation
pnpm dev:cli          # the CLI with its own settings in .sandbox/ and the Anki deck "w2d-test"
pnpm dev:cli:reset    # delete that deck with its cards, settings, and log
```

In evals, `--only <text>` runs some of the words. `known` marks a problem that we know about; `FIXED` means that it is gone, so remove `knownProblem` from the case.

### Scripts

- A package describes how to do its own work: `build`, `test`, `typecheck`, `dev` in its `package.json`. The same work has the same name in every package.
- The root only passes the work on and never runs a file from inside a package:
  - `turbo run <task>` for work of many packages that can be cached;
  - `pnpm --filter <package> <script>` for one program that takes arguments or asks questions. Turbo is not for it: it adds its own output and hides environment variables that are not in `turbo.json`.
- Only the root calls `turbo`: from a package it could call itself in a circle.
- Work on the whole repo, like Biome and Oxlint, belongs to the root.
- The root script of an app has its name: `dev:cli`, later `dev:desktop`. In the package it is just `dev`.
- `.env` at the root is only for development: the scripts read it with `--env-file-if-exists`, the programs themselves do not know about it. Variables that are already set win over it.
- In development programs run with `--conditions=@w2d/source`: then Node takes our packages from `src/`, not from `dist/`, and nothing has to be built. For this the `package.json` of a package has `@w2d/source` in `imports` and `exports`. The name is our own, because libraries already use plain `source`.
- The CLI is published as one file: `tsdown` puts our code and the libraries together, also from `src/`. A library goes to `devDependencies`; only what cannot be in the file, like a native module, goes to `dependencies`.

One package: `pnpm --filter words2deck test`.

## Development mode

`pnpm dev:cli` is the same program as `w2d`, but it keeps its data apart, so you can try things without touching your own settings and cards:

|                            | `w2d`                                   | `pnpm dev:cli`               |
| -------------------------- | --------------------------------------- | ---------------------------- |
| Settings, log              | `%APPDATA%\w2d\` or `~/.config/w2d/`    | `.sandbox/w2d/` in this repo |
| Anki deck                  | `words2deck::en-uk`, or the one you set | always `w2d-test`            |
| After a change in the code | needs `pnpm build`                      | works at once                |

The AI key, the Anki collection, the note type, and the media folder are the same for both.

```bash
pnpm dev:cli add bow             # any arguments of w2d; the first run starts setup
pnpm dev:cli why bow             # reads the log of the sandbox; `w2d why` reads your own
pnpm dev:cli:reset               # delete config, log, and deck, without asking
pnpm dev:cli:reset log deck      # only the named parts
```

`deck` deletes `w2d-test` with all its cards, so Anki must be open. No other deck can be deleted this way.

**Audio files are not deleted.** Anki has one media folder for all decks, and a card in your own deck may use the same file. To remove the files that no card uses, open Tools → Check Media in Anki. It lists all unused files of the collection, not only ours, so look through the list first.

## Commits

One line, no description, following [Conventional Commits](https://www.conventionalcommits.org):

```
type(scope): subject
```

- **scope**: the package name without `@w2d/`, e.g. `core`; for an app, its folder, e.g. `cli`. Leave it out for repo-wide changes.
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

Git hooks, installed by `pnpm install`, check the message and format staged files with Biome. CI runs the same checks plus type-check. It also runs the tests and `pnpm test:package` on Windows, macOS, and Linux with Node 22 and 24.

## Changesets

A change that a user of an app will notice brings a file `.changeset/<any-name>.md` in the same PR. `pnpm changeset` asks and writes it, or write it by hand:

```md
---

## "words2deck": minor

`w2d why --details` shows the original errors and the full answers of the AI.
```

- Name the app, also when the change is in `packages/`: only apps have versions.
- `patch` is for a fix, `minor` for a feature. Until 1.0 a breaking change is `minor` too.
- The text goes to the changelog: write what the user sees, not what changed in the code.
- Refactoring, tests, CI, and docs need no file.

## Releases

1. After each merge to `main`, [release.yml](.github/workflows/release.yml) collects the changesets in a PR named `chore: release`: the new version and `CHANGELOG.md`. GitHub starts the checks of this PR only after a maintainer approves them there.
2. Merging that PR is the decision to release; merging a feature is not, so several changes can go out together. For now a maintainer then publishes to npm by hand.

All apps share this PR, but each has its own version, and only the apps named in the changesets get a new one. An app that is not stable yet has a version `0.x`. Do not use `changeset pre`: it turns every app into a prerelease, also the stable ones.

## Files and folders

In every package `src/index.ts` only exports (in an app it is the entry point), and the code lives in one folder per topic. In `core` the topic folders are inside `domain/` and `use-cases/`, in `apps/cli` inside the folders of roles. A topic folder holds its code, tests, and `fixtures/`. The file name says what is inside:

| File               | Contents                                                        |
| ------------------ | --------------------------------------------------------------- |
| `<name>.schema.ts` | Zod schema and the type inferred from it                        |
| `<name>.types.ts`  | Interfaces and types only, no runtime code                      |
| `<name>.port.ts`   | Port interface with its request and error types (`core/ports`)  |
| `<verb-noun>.ts`   | One main function named like the file, with its private helpers |
| `<name>.ts`        | Data or an object, e.g. presets or a prompt                     |
| `<file>.test.ts`   | Test, next to the code it covers                                |

- When a folder has more than 6-7 files (tests not counted), check whether it holds several topics, and if so, split it into subfolders. If all files serve one thing, it stays as it is: never split only to lower the count.
- Import a file of another folder of the same package as `#folder/file.ts`, never `../` (Biome checks it). A file of the same folder or its subfolder is `./file.ts` or `./sub/file.ts`; `src/index.ts` uses `#` for every folder.
- Names are in kebab-case. Topic folders have no `index.ts`, and there is no shared `types.ts` for a whole package.
- An exported type does not live in the same file as a function. A type derived from a value (`z.infer`, `keyof typeof`) stays next to that value. A type used only inside one file stays there.
- Tiny related functions may share a file, e.g. `shared/result.ts`.
- A class, if one is needed, gets its own file.

## Documentation

Every fact lives in one file; the others link to it.

| File                         | For                                                         |
| ---------------------------- | ----------------------------------------------------------- |
| `README.md`                  | What the project is and how to start                        |
| `CONTRIBUTING.md`            | Work on the code: commands, commits, files and folders      |
| `ARCHITECTURE.md`            | Packages and their borders                                  |
| `apps/<app>/README.md`       | How to use the app                                          |
| `apps/<app>/ARCHITECTURE.md` | The structure of the app, if it has more than a few folders |
