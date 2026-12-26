# Commands

`w2d --help` and `w2d <command> --help` show the same options in the terminal. Anki must be open for `add` and `migrate`.

## `w2d add <text>`

Analyzes a word or a phrase and adds it to Anki. For many words at once, see [a list of words](#a-list-of-words).

```bash
w2d add ordeal
w2d add give up
w2d add bank --context We sat on the river bank
w2d add --file words.txt
w2d add --clipboard
w2d add --image photo.png
w2d add ordeal --provider ollama --model gemma3
w2d add ordeal --deck "Phrasal verbs"
```

| Option                        | Meaning                                                        |
| ----------------------------- | -------------------------------------------------------------- |
| `-c, --context <sentence...>` | The sentence the word was taken from: the AI picks its meaning |
| `-f, --file <path>`           | Add a list of words; `-` reads what another program gives      |
| `--clipboard`                 | Add the text or picture you copied, or find the sentence there |
| `--image <path>`              | Add from a picture with text, or find the sentence of the word |
| `--left`                      | Add the words that are left from earlier lists                 |
| `--picture`, `--no-picture`   | Put the picture on the card, or only its text, without asking  |
| `--parallel <number>`         | How many words of a list to work on at once                    |
| `-p, --provider <name>`       | The AI for this time: `gemini` or `ollama`                     |
| `-m, --model <name>`          | The model for this time                                        |
| `-d, --deck <name>`           | The Anki deck for this time; Anki creates it if there is none  |

`--context` takes everything up to the next flag, so put it after the word. Quotes are needed only if the sentence has characters that are special in your shell: `'`, `"`, `&`, `|`, `>`, `$`, `;`.

If there are no settings yet, `add` starts `w2d setup` first.

The exit code is 0 if every note was added or replaced, otherwise 1. In a list, a word that is already in the deck is not a failure.

### A list of words

Write each word or phrase on its own line, in a text file in UTF-8. A sentence it was taken from goes after `|`:

```text
ordeal
give up
bank | We sat on the river bank
```

```bash
w2d add --file words.txt
```

Each finished word gets a line at once: added, already in the deck, or why not. Under the lines you see which words are being worked on now. Anki has the note as soon as its line appears.

```text
✓ added | – in deck | ✗ failed | ? will ask later | ♪ has audio
✓ ♪ slur  упередження, образливий вираз
✓   gestalt  гештальт, цілісний образ
?   preciding  a question, it comes after the other words
```

`♪` marks a note with audio. When no [source of pronunciation](settings.md#pronunciation) is set for the language, this column is not there. At the end, the summary names the added words that have no audio or no transcription, and why: not found, several pronunciations, or the source did not answer. `w2d why <word>` tells more.

Your file is never changed. Empty and repeated lines are skipped.

- **Questions come at the end.** First all clear words are added. Then you answer about the others: a typo, several pronunciations, a new meaning of a word from the deck.
- **A word that is already in the deck** with the same meaning is skipped without a question. To replace its note, add this word alone.
- **When the AI reaches its limit**, the program waits and goes on by itself. If that does not help, or Anki is closed, it stops. How long to wait and how many words to work on at once is in the [settings](settings.md#limits).

Nothing is lost after a stop, Esc or Ctrl+C, or a question without an answer: the words that were not added are saved, and the next command goes on with them:

```bash
w2d add --left
```

A new list does not wait for them. The program only reminds you that they are still there. They are in `left.jsonl` next to the [settings](settings.md): delete the file if you do not need them.

If the list comes from another program (`--file -`), there is nobody to answer the questions. Answer them later with `--left`.

If some lines do not look like one word, phrase, or sentence (`apple, pear, plum`, `1. apple`, many words in a row with no end of a sentence, no letters at all, code, or a link), the program asks whether the AI should divide them. You see what it found and choose: add the words, save them next to your list to fix them first, or nothing. The same as [`w2d format`](#w2d-format-file).

### From the clipboard

Copy a text in any program, then:

```bash
w2d add --clipboard          # a word, a phrase, a sentence, or a list
w2d add trial --clipboard    # "trial", with the copied sentence as its context
```

The program shows what was copied and goes on by itself, except when:

- **the text has several lines:** you choose whether it is [a list](#a-list-of-words) or one text, e.g. a sentence from a PDF;
- **it looks like a password, a key, an address, or a link, or is longer than 300 characters:** you are asked before anything goes to the AI. A password that is a plain word cannot be recognized, so look at what is shown;
- **the word you gave is not in the copied text:** it may be there in another form, like `went` for `go`, so you decide.

A copied picture, e.g. a screenshot, is read like [a file](#from-a-picture). If both a text and a picture are copied, the text wins.

It works on Windows and macOS. On Linux it needs `wl-clipboard` (Wayland), or `xclip` (X11); `xsel` works too, but only with text.

### From a picture

A screenshot or a photo of a printed text, in PNG, JPEG, WebP, or GIF:

```bash
w2d add --image photo.png          # choose a sentence, then what to learn from it
w2d add trial --image photo.png    # "trial", with its sentence from the picture
```

1. The program shows the text it found. What it cannot read clearly is left out, e.g. letters that it "sees" in the background. An empty line stands between paragraphs, columns, and speech bubbles. If it has several sentences, you choose one. Short lines can be a [list](#a-list-of-words): then you are asked.
2. The sentence is in the input, so you can fix it. Small letters and letters on a picture, like subtitles, are sometimes read wrong.
3. You choose whether to put the picture on the card. A scene from a game or a film helps to remember a word, a page of a book does not. In a script, `--picture` or `--no-picture` answers for you.
4. Then it goes on like any other word or sentence.

The picture is under the word. The card that asks for the word shows it only with the answer, because the word is often written on it. If you learn several words of one sentence, their cards share one file. A replaced note keeps the picture it already has. A list gets no picture, and one bigger than 5 MB stays only on your computer. Cards made before version 0.5, and your own lists of blocks, need [the block `image`](settings.md#blocks): `w2d config cards --apply` adds it if you use a preset.

**The AI does not get the picture.** Only the text you confirmed goes there. A picture on a card is in Anki like any other file, so AnkiWeb gets it too when you sync. The first picture downloads the reader, about 85 MB (135 MB on the disk), checked against fixed checksums. It is in the folder `image-reader` next to the [voices](#w2d-config-piper-voice): delete it if you do not need it.

Ukrainian, Korean, and Greek, pictures in WebP or GIF, and systems other than Windows, macOS, and Linux use a smaller reader, Tesseract: 4 to 7 MB. It makes more mistakes on photos, games, and films, so save such a picture as PNG or JPEG if you can.

It reads the language you learn, if it is one of [more than 20](https://github.com/Yurgish/w2d/blob/main/packages/adapters/image-reader/tesseract/src/data/trained-languages.ts), e.g. English, German, or Ukrainian. It reads clear handwriting only partly, and it cannot read a blurred picture or one that is upside down.

### A sentence

Without `--context`, a whole sentence is something to learn from. If it has several useful words or phrases, you choose as many as you want with Space, and then press Enter. Each one becomes its own note with the sentence as an example. If one of them fails, none is added, so you can simply try again.

### The word is already in the deck

You choose: add a separate note, replace the old one, or do nothing.

Replacing writes the new content into the old note. The review history, your picture, your tags, and the reversed card stay, but your edits of other fields are lost. The old content is saved in the [log](settings.md#log), unless the log is off. Close the note in the Anki browser first: while it is open there, Anki may not let it change.

### The word has several pronunciations

One card has one pronunciation. If the meanings of a word sound different, like `bow`, you choose which cards to add. With `--context` there is usually one meaning, so there is no question. An old note with another pronunciation is not a duplicate.

## `w2d format <file>`

Divides a list in any format into words and phrases with the AI: commas, numbers, bullets, a word with its translation. Then you choose:

- **add** the words, as with `w2d add --file`;
- **save** them next to your list as `<name>.w2d.txt`, to fix them first and then `w2d add --file <name>.w2d.txt`;
- **nothing**.

```bash
w2d format notes.txt
cat notes.txt | w2d format - > words.txt
```

| In the list                | It becomes                               |
| -------------------------- | ---------------------------------------- |
| `apple, pear, plum`        | `apple`, `pear`, `plum`                  |
| `1. apple — яблуко`        | `apple`                                  |
| `груша`                    | `груша`, a word in your language is fine |
| `give up: I never give up` | `give up \| I never give up`             |
| `carrot I pulled carrots`  | `carrot \| I pulled carrots`             |
| `easy come, easy go`       | stays one idiom                          |

The AI only divides the list. It does not fix typos or change the form of a word: `add` does this later and asks you. A word that is not in your list is left out with a warning.

A long list goes in parts of 100 lines, with the same [limits](settings.md#limits) as adding a list. Without a terminal (`-`, or in a script) it asks nothing and prints the result.

## `w2d setup`

Asks for your languages, the AI, its API key, the model, whether to add reversed cards, an optional [contact for Wikimedia](settings.md#pronunciation), whether a [generated voice](#w2d-config-piper) should say the words that nobody recorded, and the Anki deck. Run it again to change them: your answers are suggested, and it changes only what it asks about and keeps the rest of the [settings](settings.md).

The API key is checked and saved in the [keychain of the system](settings.md#api-key).

Then setup checks Anki. If Anki does not answer, it tells whether Anki is missing, has no AnkiConnect, or is only closed, and can open the page to install it from. The other answers are saved in any case.

The deck comes last. You choose a new deck, `w2d::English` if you learn English, or one you already have in Anki. If Anki does not answer, you type the name. `::` puts a deck inside another one. Press Esc to keep the deck you had.

## `w2d config`

Shows where the [settings](settings.md) file is and checks it. In Windows Terminal, VS Code, iTerm2, and GNOME Terminal you can click the path.

```bash
w2d config
w2d config --open
```

| Option       | Meaning                                        |
| ------------ | ---------------------------------------------- |
| `-o, --open` | Also open the file in your program for `.json` |

If the file has a mistake, it says which one, and the exit code is 1. `--open` opens it anyway, so you can fix it.

## `w2d config model [model]`

Asks the questions of setup about the AI: the provider, its key, and the model. The other settings stay.

```bash
w2d config model                                   # choose from the list
w2d config model gemini-2.5-pro                    # without questions, for the provider in use
w2d config model --provider ollama                 # the default model of another provider
```

| Option            | Meaning                                          |
| ----------------- | ------------------------------------------------ |
| `--provider <id>` | `gemini` or `ollama`; without it, the one in use |

With a model or a provider nothing is asked or checked: `w2d add` tells what is wrong with the key or the model. The default model of a provider is not written to the settings, so a better default reaches you with an update.

## `w2d config deck [name]`

Asks the question of setup about the deck: a new one or one you have in Anki. If Anki does not answer, you type the name.

```bash
w2d config deck
w2d config deck "w2d::German"
```

`::` puts a deck inside another one. Only new notes go to the new deck; the cards you made stay where they are.

## `w2d config cards [preset]`

Chooses what the cards of the language you learn show, also the ones you already have. Your notes and your review history do not change, only the templates and the styles of the note type, e.g. `words2deck German`.

```bash
w2d config cards                         # choose, also after a look in the browser
w2d config cards minimal                 # without questions
w2d config cards --apply                 # after you changed the settings by hand
w2d config cards --undo                  # bring the old look back
```

| Option    | Meaning                                                                      |
| --------- | ---------------------------------------------------------------------------- |
| `--apply` | Update the cards in Anki after a change in the [settings](settings.md#cards) |
| `--undo`  | Bring back how the cards looked before a change, and the settings they had   |

The [presets](settings.md#presets) are for your level: `beginner`, `intermediate`, `advanced`, and `minimal` for the shortest cards.

Without options you choose one of them, or the blocks of each side yourself. The first item of the menu opens a page with the cards of all presets in your browser and then asks again. Your own cards can be seen there too, next to the presets, before you take them, change something else, or leave everything as it was. The language of words like "noun" changes only on new cards; [`w2d migrate`](#w2d-migrate) changes it on the ones you already have. Everything is saved for the language you learn; other languages keep their look.

If Anki is closed, the settings are saved, and `--apply` updates the cards later. `w2d add` tells when they have an older look than in the settings, for example after an update of w2d.

**If you edited the templates or the styles in Anki,** they are not replaced without asking. In a terminal, `w2d config cards` asks whether to keep yours; with a preset or `--apply` it changes nothing and the exit code is 1. Cards from a newer version of w2d are never changed: update w2d first.

**Before every change** the old look is saved in the folder `card-backups` next to the settings. There are three for each language: `--undo` asks which one to bring back, or takes the last one in a script. The look that was there takes its place, so a second `--undo` returns it.

## `w2d config audio [sources...]`

Chooses where audio and transcriptions come from, in which order, or turns them off for the language you learn.

```bash
w2d config audio                         # choose and order them
w2d config audio wikimedia piper         # without questions
w2d config audio --off                   # no audio and no transcriptions
```

| Option  | Meaning                                      |
| ------- | -------------------------------------------- |
| `--off` | No audio and no transcriptions for new notes |

The sources are `wikimedia` (people's recordings and transcriptions) and `piper` (a [generated voice](#w2d-config-piper-voice)). A person's recording wins over the generated voice in any order. If you choose `piper` without a voice, w2d asks you to choose one; in a script it fails and names `w2d config piper`. If the language you learn has its own list in [`sourcesByLanguage`](settings.md#pronunciation), that list changes, otherwise the common one.

## `w2d config piper [voice]`

Chooses a generated voice ([Piper](https://github.com/OHF-Voice/piper1-gpl)) for the language you learn. It says a word only when no dictionary has a person saying it, and the card marks its audio as "Synthetic voice". It does not say examples, and it skips a word with several pronunciations until you choose one.

```bash
w2d config piper                      # choose from a list and listen
w2d config piper en_GB-alba-medium    # without questions, e.g. in a script
w2d config piper en_US-libritts_r-medium --speaker 12
w2d config piper --off
w2d config piper --remove
```

| Option               | Meaning                                                         |
| -------------------- | --------------------------------------------------------------- |
| `--speaker <number>` | Which speaker of a voice made from many people, from 0          |
| `--off`              | Stop using the voice. Its files stay, so it turns on again fast |
| `--remove`           | Stop using the voice and delete its files                       |

The list shows the recommended voices, marked with ★, and the one you use. "Find another voice" shows all voices of your language, those of your region first: type a part of the name to narrow the list. A language without recommended voices shows all of them at once. The list also has a link to the [Piper samples](https://rhasspy.github.io/piper-samples/) site, where you can listen to all of them, and "Cancel", which keeps everything as it was, like Esc. A sample plays in the terminal, and any answer stops it. Some voices are made from many people, e.g. `en_US-libritts_r-medium` from 904: the list shows how many and which of them are recommended. A voice with one recommended speaker takes it without a question; with several, you choose among them or type another number. Other voices ask which one after the download, from 0. A voice with a few speakers names them, e.g. `de_DE-thorsten_emotional-medium` has `0 amused, 1 angry, …`, and you can answer with the name. "Listen to its sample first" asks for a speaker too and plays the sample of that one, and the speaker you listened to is suggested after the download. The Piper site has a sample of each. You can try speakers one by one until you keep one. A few voices, like GLaDOS, are not Piper's own and have no sample: the list says so. The site and HuggingFace show the newest version of each voice, which needs Piper 1.5; w2d installs the version before it, so it sounds a little different and works with the program w2d downloads. The first voice downloads the program that speaks (about 10 MB, checked against a fixed checksum), each voice about 20 MB more. Then the voice says a word, and you tell whether you heard it, so a voice that does not work is never saved. If you hear nothing, the sample of the voice opens in your browser: if it plays there, your terminal cannot play sound, and the voice is fine.

The files are in `%LOCALAPPDATA%\w2d\piper` on Windows, `~/Library/Application Support/w2d/piper` on macOS, and `~/.local/share/w2d/piper` on Linux. When you choose another voice, it asks whether to delete the old one.

`w2d add` never downloads anything: if the voice is in the settings but its files are missing, it warns and adds the words without it. After a list, words without audio get a hint about this command.

## `w2d migrate`

Updates the notes you already have to how w2d writes them now, e.g. after an update of w2d or when you choose another language of the labels. It takes the data that each note keeps inside, so it needs no AI. Your reviews, the audio, the pictures, the sentence of yours, and the tags stay as they are.

It works with one deck, without the decks inside it, and with the notes of the language you learn, e.g. `words2deck German`. Notes in `words2deck Vocab v1`, made before version 0.4, stay as they are.

```bash
w2d migrate                              # show what will change, then ask
w2d migrate --yes                        # without questions
w2d migrate --undo                       # bring the old texts back
```

Before the change it shows how many notes are out of date and an example, and asks. Then it saves two copies in `migrate-backups` next to `config.json`: the old texts and the whole deck with its reviews.

| Option              | Meaning                                                                   |
| ------------------- | ------------------------------------------------------------------------- |
| `-y, --yes`         | Do not ask. Without a terminal and without this option nothing is changed |
| `-d, --deck <name>` | Another deck than in the settings                                         |
| `--undo`            | Bring back the texts from before a run                                    |

A field that you edited in Anki stays as you wrote it, and so do notes that cannot be read or that a newer version of w2d wrote. The command names all of them.

`--undo` asks which run to undo if there were several in this deck; with `--yes` or without a terminal it takes the last one. A field that was changed after that run stays, and the command names it.

If that does not help, import the last `.apkg` file from `migrate-backups` in Anki 23.10 or newer and set "Update notes" to "Always": "If newer" brings nothing back. This also replaces the edits you made in the notes of this deck after the copy. The reviews of the cards you have stay as they are now. The last three such files are kept.

## `w2d why [text]`

Explains how a word was added, or why it was not: answers of the AI, all pronunciations that were found, your answers, and errors. With a word it shows every attempt to add it, without a word the last attempt.

```bash
w2d why
w2d why bow
w2d why bow --details
```

| Option      | Meaning                                                      |
| ----------- | ------------------------------------------------------------ |
| `--details` | Also show the original errors and the full answers of the AI |

It reads the [log](settings.md#log), so it knows nothing about words that were added while the log was off.
