# Architecture

A monorepo with one core and thin clients, built as ports and adapters: the core says what it needs through interfaces, and separate packages implement them. An AI provider, a source of pronunciation, or a client can be replaced without changing the rest.

```
apps/*  ──►  packages/core  ◄──  packages/adapters/<port>/<technology>
```

An arrow means "imports". No arrow goes out of the core.

## Packages

| Folder                                      | What is there                                                                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core`                             | `domain/`: types, Zod schemas, rules; `ports/`: interfaces; `use-cases/`: the pipeline, e.g. `addWord`. Knows nothing about Anki |
| `packages/download`                         | For adapters that download at run time: checks a file by its hash, unpacks it, installs npm packages; only Node                  |
| `packages/adapters/deck/anki-connect`       | Port `Deck`. Everything about Anki: notes, HTML of their fields, card templates, AnkiConnect                                     |
| `packages/adapters/llm/openai-compatible`   | Port `LlmProvider`: Gemini, Ollama, and other servers with the OpenAI API                                                        |
| `packages/adapters/prompts/default`         | Ports `AnalyzePrompt` and `MatchPrompt`: versioned prompts                                                                       |
| `packages/adapters/pronunciation/wikimedia` | Port `WordSource`: audio and transcriptions from Wiktionary and Commons                                                          |
| `packages/adapters/pronunciation/piper`     | Port `WordSource`: a synthetic voice; downloads its engine and voices when the user turns it on                                  |
| `packages/adapters/audio/lame`              | Port `AudioEncoder`: WAV to MP3, so files of any source are small                                                                |
| `packages/adapters/image-reader/light-ocr`  | Port `ImageReader`: text from a picture on this computer; downloads its engine with the first picture; only Node                 |
| `packages/adapters/image-reader/tesseract`  | The same port for the alphabets, formats, and systems that `light-ocr` does not have; the client gives it the big data files     |
| `packages/adapters/platform/node`           | Port `SecretStore`: the keychain of the system                                                                                   |
| `apps/cli`                                  | The terminal client, [its structure](apps/cli/ARCHITECTURE.md)                                                                   |
| `apps/evals`                                | Checks of a real AI and of Wikimedia on test words                                                                               |

The port `UserChoice` has no package: every client asks the user in its own way.

## Rules

1. `core` depends only on `zod`: no Node, DOM, `fetch`, or other workspace packages. It must run in Node and in a browser, so everything else comes through a port.
2. Inside `core` imports go one way: `use-cases` → `ports` → `domain`.
3. Adapters depend on `core` and, if they download something, on `download`; never on each other or on apps.
4. Apps import only the public `index.ts` of a package. Each app chooses its adapters and puts them together itself.
5. Use cases return `Result<T, E>` with typed errors. They do not throw for expected failures and do not log or print.
6. A Zod schema is the single definition of a shape: types and the JSON Schema for the AI come from it.
7. The core is tested without network or Anki: small stubs replace the ports.

The borders that tools can check are in `biome.json`, `apps/cli/biome.json`, and the `tsconfig.json` of each package.
