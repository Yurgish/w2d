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

Messages follow [Conventional Commits](https://www.conventionalcommits.org): `type(scope): subject`, for example `fix(core): keep leading dot`. Git hooks, installed by `pnpm install`, check the message and format staged files with Biome. CI runs the same checks plus type-check, tests, and build.

## Layout

```
apps/       clients (CLI, desktop, browser extension, Anki add-on)
packages/   core and adapters
```
