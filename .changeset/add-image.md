---
"words2deck": minor
---

**Add words from a picture: `w2d add --image`**

Found a good sentence in a photo of a book, a game, or a video? You no longer have to type it. Take a screenshot or a photo, choose the sentence, and fix it if a letter was read wrong:

```bash
w2d add --image photo.png          # choose a sentence, then what to learn from it
w2d add trial --image photo.png    # the word "trial", with its sentence from the picture
w2d add --clipboard                # the same for a screenshot you copied
```

You can put the picture on the card too: it is shown under the word. The AI gets only the text you confirmed, never the picture. The first picture downloads a reader of about 85 MB, or about 6 MB for Ukrainian, Korean, and Greek. It reads printed text in more than 20 languages, also on photos, in games, and in films. [More about it](https://github.com/Yurgish/w2d/blob/words2deck@0.5.0/apps/cli/docs/commands.md#from-a-picture)
