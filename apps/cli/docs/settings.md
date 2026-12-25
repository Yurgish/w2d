# Settings

`w2d setup` creates the file and changes the main settings. The rest you can edit by hand: `w2d config --open` opens it.

- Windows: `%APPDATA%\w2d\config.json`
- macOS and Linux: `~/.config/w2d/config.json`, or `$XDG_CONFIG_HOME/w2d/config.json`

Only `profile` is required. This file has the default values of everything else:

```json
{
  "profile": { "nativeLang": "uk", "learningLang": "en" },
  "llm": { "provider": "gemini", "model": "gemini-3.5-flash-lite", "limits": {} },
  "anki": { "deck": "words2deck::en-uk", "url": "http://127.0.0.1:8765", "timeoutMs": 10000 },
  "note": { "addReverse": true },
  "cards": { "preset": "intermediate" },
  "pronunciation": { "sources": ["wikimedia"], "sourcesByLanguage": {}, "transcription": "simple" },
  "log": { "limit": 500 }
}
```

## Languages

`profile` has the codes of two different languages, e.g. `uk` or `pt-BR`.

`learningLang` also sets the accent: `en` means American, use `en-GB` for British. If there is no recording in it, another one is taken, and the CLI and the card name its accent.

## AI

`llm.provider` is `gemini` or `ollama`. Without `llm.model`, the default model of the provider is used: `gemini-3.5-flash-lite` or `gemma3`.

### Limits

`llm.limits` says how fast to work on [a list of words](commands.md#a-list-of-words). Each AI has its own, so a change for one does not touch the others. Write only what you change:

```json
"llm": {
  "limits": {
    "gemini": { "parallel": 10, "requestsPerMinute": 100 },
    "ollama": { "parallel": 2 }
  }
}
```

| Setting             | Meaning                                                     | Gemini   | Ollama   |
| ------------------- | ----------------------------------------------------------- | -------- | -------- |
| `parallel`          | How many words to work on at once                           | 3        | 1        |
| `requestsPerMinute` | Send no more requests a minute than this                    | no limit | no limit |
| `pauseSeconds`      | How long to wait after a refusal if the AI does not say     | 60       | 60       |
| `maxPauses`         | How many pauses in a row may not help before the list stops | 3        | 3        |

A word needs one or more requests. The limits of your Gemini key are in [Google AI Studio](https://aistudio.google.com/rate-limit): with `requestsPerMinute` a little below them there are fewer pauses.

### API key

The key is not in this file. `w2d setup` saves it in the keychain of the system: Windows Credential Manager, macOS Keychain, or Secret Service on Linux (GNOME Keyring, KWallet). Where there is no keychain, use the environment variable `W2D_GEMINI_API_KEY`.

## Anki

- `anki.deck`: the deck for new notes; `::` separates nested decks. `w2d setup` writes it. Without it, the deck is `words2deck::<learning>-<native>`, e.g. `words2deck::en-uk`, as before version 0.2.1.
- `anki.url`: the address of AnkiConnect.
- `anki.timeoutMs`: how long to wait for its answer.
- `note.addReverse`: also add the reversed card.

## Cards

A card is made of blocks. Choose a preset, or write your own lists:

```json
"cards": {
  "preset": "intermediate",
  "labels": "learning",
  "forward": { "front": ["word", "audio", "example"], "back": ["senses", "forms"] },
  "reverse": { "front": ["translation"], "back": ["word", "audio", "senses"] },
  "senses": ["translation", "definition", "definitionNative", "examples"],
  "folded": ["definitionNative"],
  "byLanguage": {
    "de": { "preset": "beginner", "senses": ["translation", "definitionNative", "examples"] }
  }
}
```

| Setting      | What it is for                                                 | Cards you already have |
| ------------ | -------------------------------------------------------------- | ---------------------- |
| `preset`     | A ready look for your level; the settings below change it      | change                 |
| `forward`    | The card from the word to its meaning: its question and answer | change                 |
| `reverse`    | The reversed card, from the meaning to the word                | change                 |
| `senses`     | What each meaning has: explanations, examples, synonyms        | change                 |
| `folded`     | What of it waits for a tap                                     | change                 |
| `labels`     | The language of words like "noun"                              | stay as they are       |
| `byLanguage` | The same settings for one language                             | as above               |

Every setting is optional. A list replaces the same list of the preset, and its order is the order on the card.

Each language you learn has its own note type in Anki, e.g. `words2deck German`. After a change here run `w2d config cards --apply`: it updates also the cards you already have. [`w2d config cards`](commands.md#w2d-config-cards-preset) without options shows the cards and asks what to put on them.

### Blocks

`forward` asks for the meaning of a word, `reverse` asks for the word. "Always" is a block that the side must have; "–" means that it would give the answer away or is already on the card.

| Block          | Shows                                    | `forward.front` | `forward.back` | `reverse.front` | `reverse.back` |
| -------------- | ---------------------------------------- | --------------- | -------------- | --------------- | -------------- |
| `word`         | The word with its article                | always          | –              | –               | always         |
| `partOfSpeech` | Noun, verb, idiom                        | yes             | yes            | yes             | yes            |
| `reading`      | The transcription, or how to read kanji  | yes             | yes            | –               | yes            |
| `audio`        | The sound; its author is folded          | yes             | yes            | –               | yes            |
| `example`      | One example for each meaning             | yes             | –              | –               | –              |
| `translation`  | The translations of all meanings         | –               | –              | always          | –              |
| `senses`       | The meanings with their parts, see below | –               | always         | –               | always         |
| `forms`        | The gender and the forms                 | yes             | yes            | –               | yes            |
| `context`      | The sentence where you met the word      | yes             | yes            | –               | yes            |
| `notes`        | A literal translation, "a form of…"      | –               | yes            | –               | yes            |
| `image`        | A picture that you added in Anki         | yes             | yes            | yes             | yes            |

### Parts of a meaning

`senses` says what each meaning has. The note has all the parts in any case.

| Part                 | Shows                                                   |
| -------------------- | ------------------------------------------------------- |
| `translation`        | The translations; always there                          |
| `definition`         | The definition in the language you learn                |
| `definitionNative`   | The definition in your language                         |
| `examples`           | All examples of a single meaning, or one of each        |
| `exampleTranslation` | The translation of an example, folded; needs `examples` |
| `synonyms`           | Words with the same meaning                             |
| `antonyms`           | Words with the opposite meaning                         |
| `register`           | Where the word is used, e.g. informal or medicine       |

`folded` names the parts that open with a tap on 🌐 above the meanings: `translation` and `definitionNative` can be there. A card that asks with the translation does not hide it on the answer.

### Presets

They differ in how much of your own language you see:

- `beginner` explains everything in your language.
- `intermediate`, the default one, explains in the language you learn. Your language is one tap away, so you try to understand first.
- `advanced` has only the language you learn, and even the translation needs a tap.
- `minimal` has just the translation and examples.

| List            | `beginner`                                                       | `intermediate`                                                                           | `advanced`                                                             | `minimal`                |
| --------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------ |
| `forward.front` | `word` `audio`                                                   | `word` `partOfSpeech` `reading` `audio` `example`                                        | `word` `example`                                                       | `word` `audio`           |
| `forward.back`  | `forms` `senses` `context`                                       | `forms` `senses` `context`                                                               | `reading` `audio` `forms` `senses` `context`                           | `senses`                 |
| `reverse.front` | `translation`                                                    | `translation` `partOfSpeech`                                                             | `translation`                                                          | `translation`            |
| `reverse.back`  | `word` `audio` `forms` `senses` `context`                        | `word` `reading` `audio` `forms` `senses` `context`                                      | `word` `reading` `audio` `forms` `senses` `context`                    | `word` `audio` `senses`  |
| `senses`        | `translation` `definitionNative` `examples` `exampleTranslation` | `translation` `definition` `definitionNative` `examples` `exampleTranslation` `synonyms` | `translation` `definition` `examples` `synonyms` `antonyms` `register` | `translation` `examples` |
| `folded`        |                                                                  | `definitionNative`                                                                       | `translation`                                                          |                          |
| `labels`        | `native`                                                         | `learning`                                                                               | `learning`                                                             | `learning`               |

### Labels

`labels` is the language of words like "noun" or "plural" on the card: `learning`, `native`, or `english`. There are labels in English, German, and Ukrainian; other languages get English ones. Without it, the preset decides. They are written into the note, so a change is only for new notes.

### One language

`byLanguage` changes the cards of one language. Its key is the main code: `en`, also for `en-GB`. Without its own `preset` the language keeps your common lists; with it, it starts from that preset and its labels.

### Your own styles

Write CSS in the file `cards.css` next to `config.json`. It goes after our styles on the cards of all languages, so it wins over them:

```css
.card {
  font-size: 22px;
}
.block-word {
  color: teal;
}
```

A block has the class `block-<name>`, e.g. `block-forms`; most parts of a meaning have `part-<name>`, e.g. `part-synonyms`. Then run `w2d config cards --apply`. A change that you make in Anki itself works too, but w2d asks before it replaces the cards.

### In Anki

- To correct a translation, edit the field `Senses`: the answer shows it. `Translation` is only the question of the reversed card.
- Do not edit `SenseData` and `W2dMeta`: the program keeps its data there.
- The colours come from the theme of Anki, unless you set them in `cards.css`.
- Notes made before version 0.4 stay in `words2deck Vocab v1` with their old look. New words are compared with them too.
- The settings of older versions, like `exampleOnFront` or `definitionLang`, still work.

## Pronunciation

Audio and transcriptions come from dictionaries, not from the AI.

- `sources`: the sources in the order of priority: `wikimedia` (Wiktionary and Wikimedia Commons) and `piper` (a generated voice on your computer). The words you add are sent to Wikimedia; Piper sends nothing. A person's recording always wins over the generated voice, whatever the order. An empty list turns all audio and transcriptions off. [`w2d config audio`](commands.md#w2d-config-audio-sources) changes it with questions.
- `sourcesByLanguage`: replaces the list for a language, e.g. `{ "en": [] }`.
- `transcription`: `simple` (`/…/`), `detailed` (`[…]`), or `both`.
- `wikimedia.contact`: your email or Wikimedia user name, optional. Wikimedia asks programs for a contact, so it can write to you instead of blocking the program if something goes wrong. Only Wikimedia gets it, in the `User-Agent` header. Besides it, w2d sends a random id of your installation, kept in the file `install-id` next to the settings: then Wikimedia can stop one installation without stopping everyone.
- `piper.voices`: the generated voice for each language, e.g. `{ "en": "en_GB-alba-medium" }`; a voice for `en-GB` wins over one for `en`. For another speaker than the first of a voice made from many people: `{ "en": { "voice": "en_US-libritts_r-medium", "speaker": 12 } }`. Set it with [`w2d config piper`](commands.md#w2d-config-piper), which also downloads it.

## Log

`log.jsonl` next to `config.json` has your last attempts, for `w2d why`. `log.limit` is how many to keep, or 0 to turn the log off. Each word of a list is an attempt, so for long lists make it bigger.

It has your words, sentences, and the answers of the AI as plain text, and never API keys. Delete the file to clear the log.

## Environment variables

They win over the settings, and the flags `--provider` and `--model` win over them. None is required.

| Variable             | Meaning                                                |
| -------------------- | ------------------------------------------------------ |
| `W2D_GEMINI_API_KEY` | The key of Gemini, used instead of the saved one       |
| `W2D_PROVIDER`       | The AI                                                 |
| `W2D_MODEL`          | Its model                                              |
| `W2D_ANKI_DECK`      | The deck for new notes; `--deck` wins over it          |
| `W2D_ANKI_API_KEY`   | The key of AnkiConnect, if you set one in its settings |
