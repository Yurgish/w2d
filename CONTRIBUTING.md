# Contributing

How to work on the code of any package. An app can have rules of its own: [apps/cli/CONTRIBUTING.md](apps/cli/CONTRIBUTING.md).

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

One package: `pnpm exec turbo run test --filter @w2d/core`. Tests take `#` imports from `dist/`, so `pnpm --filter` alone would check the last build.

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

````text
---
"words2deck": minor
---

**See everything about a failed word: `w2d why --details`**

When a word was not added, you can now see the original error and the full answer of the AI:

```bash
w2d why bow --details
```
````

- Name the app, also when the change is in `packages/`: only apps have versions.
- `patch` is for a fix, `minor` for a feature. Until 1.0 a breaking change is `minor` too.
- Refactoring, tests, CI, and docs need no file.

### How to write the text

It goes to the changelog as it is. Present the change to somebody who uses the app and has never seen the code.

A feature has up to four parts, in this order:

1. **A title in bold**: what the user can do now, and the command if there is one.
2. One or two sentences: what was inconvenient before, and what is different now.
3. An example: a command to copy, or what is on the screen. For a change of how something looks, show before and after.
4. Only if needed: what the user has to do, what stays as it was, and a link to the docs.

A fix is one or two sentences without a title: what went wrong and when, then how it works now.

> Words with a capital letter, like `March`, could not be added when they had a recording. Now they can.

- Use simple words and short sentences, and say "you". No names from the code, and no words like "hash", "schema", or "note type" if a simpler one is enough.
- One file is one change. Two features are two files. The changelog takes them in the order of their names, so name the main one to be first. If the changes of one release belong together, say in a sentence how one leads to the next.
- Do not list every option and every case: that is for the docs. If the text without the example is longer than five sentences, cut it.
- If something works differently without the user asking for it, say so and tell how to get the old behavior back, or that it is not possible.
- Links are full, because the text is also shown in GitHub releases, and lead to the tag of the release, not to `main`: `https://github.com/Yurgish/w2d/blob/words2deck@0.4.0/...`. Then they still work after the docs change. `pnpm changeset status --verbose` shows the next version. Headings inside are not allowed: they break the changelog.

Check: can somebody who reads only the title and the example tell whether they need it?

## Releases

1. After each merge to `main`, [release.yml](.github/workflows/release.yml) collects the changesets in a PR named `chore: release`: the new version and `CHANGELOG.md`. It uses the secret `RELEASE_TOKEN`: a fine-grained token of a maintainer for this repo, with write access to Contents and Pull requests. When it expires, this step fails until the secret has a new one.
2. Merging that PR is the decision to release; merging a feature is not, so several changes can go out together. Then each app with a new version is published by its own workflow. For the CLI, [publish-cli.yml](.github/workflows/publish-cli.yml) sends the package to npm and creates the tag and the GitHub release.
3. A maintainer approves the new version of the CLI on npmjs.com, in Staged Packages. Only then can users install it. Do it before the next merge to `main`, otherwise the workflow sends the same version again.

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
| `CONTRIBUTING.md`            | Work on any code: commands, commits, files and folders      |
| `ARCHITECTURE.md`            | Packages and their borders                                  |
| `apps/<app>/README.md`       | What the app does and how to start                          |
| `apps/<app>/docs/`           | Everything else for its users, e.g. commands and settings   |
| `apps/<app>/CONTRIBUTING.md` | Work on this app only                                       |
| `apps/<app>/ARCHITECTURE.md` | The structure of the app, if it has more than a few folders |
