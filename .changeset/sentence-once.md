---
"words2deck": minor
---

**Your sentence is on the card once, not twice**

The sentence where you met a word was among the examples and then again at the bottom of the answer. Now the ready looks show it only as an example. The sentence stays in the note. To update the cards you already have:

```bash
w2d config cards --apply
```

To have it at the bottom again, add the block `context` to your own list: [blocks](https://github.com/Yurgish/w2d/blob/words2deck@0.5.0/apps/cli/docs/settings.md#blocks)
