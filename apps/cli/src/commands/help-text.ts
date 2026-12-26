export const helpText = `
Examples:
  w2d setup
  w2d add ordeal
  w2d add give up
  w2d add bank --context We sat on the river bank
  w2d add --file words.txt
  w2d add --left
  w2d add --clipboard
  w2d add bank --clipboard
  w2d add --image photo.png
  w2d format notes.txt
  w2d add ordeal --provider ollama --model gemma3
  w2d add ordeal --deck "Phrasal verbs"
  w2d why ordeal
  w2d why ordeal --details
  w2d config --open
  w2d migrate

Environment variables, none of them is required:
  W2D_GEMINI_API_KEY  key of Gemini, used instead of the one saved by setup
  W2D_PROVIDER        AI provider, used instead of the one in the settings
  W2D_MODEL           AI model, used instead of the one in the settings
  W2D_ANKI_DECK       Anki deck, used instead of the one in the settings
  W2D_ANKI_API_KEY    key of AnkiConnect, if you set one in its settings

Needs Anki running with the AnkiConnect add-on (code 2055492159).
Help and problems: https://github.com/Yurgish/w2d`;
