---
"words2deck": minor
---

**Add what you just copied: `w2d add --clipboard`**

Before, you had to type or paste a word and its sentence into the terminal, and quotes in the sentence could break the command. Now copy the text anywhere and run:

```bash
w2d add --clipboard          # a word, a sentence, or a list you copied
w2d add trial --clipboard    # the word "trial", with the sentence you copied
```

You see what was copied. If it looks like a password or a link, or is very long, w2d asks before it sends anything to the AI. [More about it](https://github.com/Yurgish/w2d/blob/words2deck@0.5.0/apps/cli/docs/commands.md#from-the-clipboard)
