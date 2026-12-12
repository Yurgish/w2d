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
apps/       clients (CLI, desktop, browser extension, Anki add-on)
packages/   core and adapters
```
