<h1 align="center">words2deck</h1>

<p align="center">
  Learning new words with Anki is great.<br>Making a card every time you don't know a word is not.
</p>

> **Early alpha.** Right now it's a small CLI app. Things may break, and things will change.

You learn new words with Anki. Smart move.

But making a card every single time you meet a new word? Boring. Slow. You stop doing it after a week.

**words2deck does it for you.** Give it a word or a phrase, and you get a ready Anki note with:

- translation
- part of speech
- meanings
- examples
- pronunciation, with real audio when there is a recording

One command. A few seconds. Back to learning.

## How it looks

```console
$ w2d add ordeal
Added to words2deck::en-uk
ordeal  /ɔːˈdiːl/  noun
1. тяжке випробування
   Surviving the storm was a terrible ordeal for them.
```

## Why you'll like it

- **Free and open source.** No subscription, no account, no catch.
- **Runs on your computer.** It talks straight to your Anki. There is no server of ours in the middle.
- **Your AI, your key.** Use Gemini with your own key and pay only for what you use, which is often a few cents or nothing on the free plan. Or run a local model with Ollama, and the AI part stays on your computer too.

What leaves your computer: the word and its sentence go to the AI you picked, and the word goes to Wiktionary to find its pronunciation.

## Quick start

You need [Node.js](https://nodejs.org) 22.12+, [Anki](https://apps.ankiweb.net), the [AnkiConnect](https://ankiweb.net/shared/info/2055492159) add-on, and a [Gemini API key](https://aistudio.google.com/apikey) or [Ollama](https://ollama.com).

```bash
npm install --global words2deck
w2d setup
w2d add serendipity
```

That's it. Open Anki and see your new card.

Want more? Here are [all commands](apps/cli/docs/commands.md) and [all settings](apps/cli/docs/settings.md).

## What's in this repo

This is a monorepo. Today it holds one app, but more are coming (i hope).

| App                    | What it does               |
| ---------------------- | -------------------------- |
| [`apps/cli`](apps/cli) | The `w2d` command line app |

## Roadmap

### Works today

- [x] Add a word or a phrase with AI, also with the sentence you found it in
- [x] Add what you copied: `w2d add --clipboard`
- [x] Read a word and its sentence from a picture: `w2d add --image photo.png`
- [x] Your native language and the one you learn
- [x] Audio and transcription from Wiktionary
- [x] Reversed cards
- [x] Many words at once, from a file
- [x] A question instead of a silent duplicate when you already have the word

### Now: the road to 1.0

- [x] Pick the deck, also one you already have
- [x] Reversed card or not: a question in the setup, not a line in a file
- [x] A generated voice for words nobody recorded, on your computer
- [ ] Your own note types, not only ours
- [x] Choose which fields to show and the language of definitions, also for cards you already made
- [x] Update the notes you already have when we change how they are written, and undo it
- [ ] Other languages. You can already pick any pair and it may just work, but so far only English for Ukrainian speakers is really tested. German is most likely next, bruh. Expect bugs, and God help us
- [ ] More AI providers, and local models that are really tested
- [ ] More audio sources, TTS

### Next: your old decks

- [ ] Add audio to the cards you already have
- [ ] Turn your old decks into our note type without losing your progress
- [ ] New kinds of cards, like a sentence with a missing word

### Then: catch words anywhere

- [ ] Save words from your phone or any other device, and turn them into cards later
- [ ] Snap a photo, get a card with the word and its sentence

### Later

- [ ] Anki add-on that says "You have 5 new words waiting. Add them?"
- [ ] Desktop app for people who don't like terminals

## Contributing

Ideas, bugs, and pull requests are welcome. [Open an issue](https://github.com/Yurgish/w2d/issues) and say hi. If you want to touch the code, start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[AGPL-3.0-or-later](LICENSE)
