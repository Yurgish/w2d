# words2deck (w2d)

Turns words, phrases, or a word in context into Anki notes: translation, part of speech, meanings, examples, pronunciation, and an optional reversed card. Uses a local or cloud AI of your choice.

Early development: the monorepo is being set up, nothing to run yet.

## Requirements

- Node.js 24 (see `.nvmrc`)
- pnpm 10, via corepack: `corepack enable`

## Commands

```bash
pnpm install
pnpm build        # build all packages (Turborepo)
pnpm test         # run tests
pnpm typecheck    # type-check all packages
pnpm lint         # Biome: lint + format check
pnpm lint:fix     # Biome: apply safe fixes and formatting
pnpm evals        # check a real AI model on test words; needs W2D_GEMINI_API_KEY in .env
```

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

One commit is one logical change. If the subject needs an "and", consider splitting it.

Git hooks, installed by `pnpm install`, check the message and format staged files with Biome. CI runs the same checks plus type-check, tests, and build.

## Layout

```
apps/       clients (CLI, desktop, browser extension, Anki add-on) and evals
packages/   core, prompts, Anki notes and cards (anki), and adapters
```

In every package `src/index.ts` only exports (in an app it is the entry point), and the code lives in one folder per topic. The file name says what is inside:

| File               | Contents                                                        |
| ------------------ | --------------------------------------------------------------- |
| `<name>.schema.ts` | Zod schema and the type inferred from it                        |
| `<name>.types.ts`  | Interfaces and types only, no runtime code                      |
| `<name>.port.ts`   | Port interface with its request and error types (`core/ports`)  |
| `<verb-noun>.ts`   | One main function named like the file, with its private helpers |
| `<name>.ts`        | Data or an object, e.g. presets or a prompt                     |
| `<file>.test.ts`   | Test, next to the code it covers                                |

- Names are in kebab-case. Topic folders have no `index.ts`, and there is no shared `types.ts` for a whole package.
- An exported type does not live in the same file as a function. A type derived from a value (`z.infer`, `keyof typeof`) stays next to that value. A type used only inside one file stays there.
- Tiny related functions may share a file, e.g. `shared/result.ts`.
- A class, if one is needed, gets its own file.
