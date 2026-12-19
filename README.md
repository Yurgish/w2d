# words2deck (w2d)

Turns words, phrases, or a word in context into Anki notes: translation, part of speech, meanings, examples, pronunciation, and an optional reversed card. Uses a local or cloud AI of your choice.

Early development: the CLI adds one word at a time to Anki.

## Start

Needs Node.js 24 and pnpm 10 (`corepack enable`), Anki with the [AnkiConnect](https://ankiweb.net/shared/info/2055492159) add-on, and a Gemini API key or [Ollama](https://ollama.com).

```bash
pnpm install && pnpm build
npm install --global ./apps/cli     # once; `pnpm link --global` fails on Windows across drives

w2d add ordeal                      # the first run asks for languages, AI, and API key
```

## More

- [apps/cli/README.md](apps/cli/README.md): commands and settings of the CLI
- [CONTRIBUTING.md](CONTRIBUTING.md): how to run, check, and commit changes; where files go
- [ARCHITECTURE.md](ARCHITECTURE.md): packages and what may import what; each app describes its own structure, e.g. [apps/cli/ARCHITECTURE.md](apps/cli/ARCHITECTURE.md)
