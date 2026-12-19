# words2deck CLI

Adds words to Anki from the terminal: `w2d add <word>`.

Needs Anki running with the [AnkiConnect](https://ankiweb.net/shared/info/2055492159) add-on, and a Gemini API key or [Ollama](https://ollama.com).

```bash
pnpm install && pnpm build          # at the root of the repo
npm install --global ./apps/cli     # once; `pnpm link --global` fails on Windows across drives

w2d setup                           # languages, AI, model, and API key; run it again to change them
w2d add ordeal                      # one word
w2d add bank --context We sat on the river bank
w2d add give up --provider ollama --model gemma3
w2d why bow                         # how the word was added, or why it was not
w2d why bow --details               # with the original errors and the full answers of the AI
```

`--context` takes everything up to the next flag, so put it after the word. Quotes are needed only if the sentence has characters that are special in your shell: `'`, `"`, `&`, `|`, `>`, `$`, `;`.

`w2d --help` shows examples and the environment variables. `--provider` and `--model` belong to `add`. Without linking: `node apps/cli/src/index.ts`. Run `pnpm build` again after a change in `packages/`.

`w2d setup` checks the API key and saves it in the keychain of the system: Windows Credential Manager, macOS Keychain, or Secret Service on Linux (GNOME Keyring, KWallet). The environment variable `W2D_GEMINI_API_KEY` wins over the saved key; use it where there is no keychain.

At the end, setup checks Anki. If it does not answer, setup tells whether Anki is missing, has no AnkiConnect, or is only closed, and can open the page to install it from. The settings are saved in any case.

When the AI fails, `w2d add` tells whether the key is wrong, the limit is reached, the model does not exist, or there is no connection, and what to do about it.

## Settings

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

## Adding a word

- If the word is already in the deck, you choose: add a separate note, replace the old one, or do nothing. Replacing writes the new content into the old note, so the review history stays; your picture, your tags, and the reversed card stay too, but your edits of other fields are lost. The old content is saved in `log.jsonl` (`replaced`), unless the log is off. Close the note in the Anki browser first: while it is open there, Anki may not let it change.
- One card has one pronunciation. If the meanings of a word sound different (`bow`), you choose which cards to add; with `--context` there is usually one meaning, so there is no question. An old note with another pronunciation is not a duplicate.
- The exit code is 0 if every note was added or replaced, otherwise 1.
