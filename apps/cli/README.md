<h1 align="center">words2deck</h1>

<p align="center">
  <strong>Learning new words with Anki is great.<br>Making a card every time you don't know a word is not.</strong>
</p>

Give `w2d` a word or a phrase, and you get a ready Anki note: translation, part of speech, meanings, examples, and pronunciation. One command. A few seconds. Back to learning.

```console
$ w2d add ordeal
Added to w2d::English
ordeal  /ɔːˈdiːl/  noun
1. тяжке випробування
   Surviving the storm was a terrible ordeal for them.
```

> **Early alpha.** Things may break, and things will change.

## What you need

- [Node.js](https://nodejs.org) 22.12 or newer.
- [Anki](https://apps.ankiweb.net) with the AnkiConnect add-on: in Anki open Tools → Add-ons → Get Add-ons, enter the code `2055492159`, and restart Anki.
- A [Gemini API key](https://aistudio.google.com/apikey), or [Ollama](https://ollama.com) with a model, e.g. `ollama pull gemma3`.

## Quick start

Open Anki and run:

```bash
npm install --global words2deck
w2d setup
w2d add serendipity
```

That's it. Your new card is in Anki.

## A few more tricks

```bash
w2d add bank --context We sat on the river bank   # the meaning from your sentence
w2d add --file words.txt                          # many words, one on each line
w2d add --clipboard                               # what you just copied
w2d add --image photo.png                         # a sentence from a screenshot or a photo
w2d format notes.txt                              # a list in any format: the AI divides it
w2d why serendipity                               # what happened with this word, and why
w2d config model                                  # another AI or model, without the whole setup
w2d config deck                                   # another deck for new notes
w2d migrate                                       # update the notes you already have, without AI
w2d config --open                                 # open the settings file
w2d --help                                        # everything else
```

- [All commands](https://github.com/Yurgish/w2d/blob/main/apps/cli/docs/commands.md)
- [All settings](https://github.com/Yurgish/w2d/blob/main/apps/cli/docs/settings.md)

## Where your words go

There is no server of ours in the middle. The word and its sentence go to the AI you picked (with Ollama they stay on your computer), and the word goes to Wiktionary to find its pronunciation. Your API key is kept in the keychain of your system.

## Something broke?

`w2d why --details` shows the last attempt in full. [Open an issue](https://github.com/Yurgish/w2d/issues) with its output and say hi. It has your word and sentence, but no API keys.

The roadmap and the code are [on GitHub](https://github.com/Yurgish/w2d).

## License

[AGPL-3.0-or-later](https://github.com/Yurgish/w2d/blob/main/LICENSE)
