---
"words2deck": minor
---

**Update the notes you already have: `w2d migrate`**

Words like "noun" are written into a note when you add it, so another look from `w2d config cards` does not change their language. This command does, without AI. You see what will change before you agree:

```text
$ w2d migrate
25 of 25 notes in the deck "German" are out of date

For example, "Haus", PartOfSpeech:
  now:   Nomen
  after: іменник
```

Your reviews and everything you edited in Anki stay. Changed your mind? `w2d migrate --undo` brings the old texts back. It is for the new cards only: notes made before version 0.4 stay as they are. When a later version of w2d writes notes in a better way, the same command will update yours. [More about it](https://github.com/Yurgish/w2d/blob/words2deck@0.4.0/apps/cli/docs/commands.md#w2d-migrate)
