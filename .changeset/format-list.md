---
"words2deck": patch
---

- New command `w2d format <file>`: your list no longer has to be one word on each line. Write it as you like, e.g. `apple, pear, plum`, `1. apple — яблуко`, or all words in one line, and the AI turns it into one word on each line. It does not change the words themselves. You see the result and choose: add the words, or save them as `<file>.w2d.txt` to fix them first.
- `w2d add --file` does the same when your list looks like it is in another format: it asks first, and adds nothing you have not seen.
