import type { Sample } from "./sample.types.ts";
import { EMPTY_WORD, sampleSense } from "./sample-sense.ts";

export const englishSamples: readonly Sample[] = [
  {
    reading: "/ɔːˈdiːl/",
    data: {
      ...EMPTY_WORD,
      lemma: "ordeal",
      senses: [
        sampleSense(
          "noun",
          ["тяжке випробування"],
          [
            "A very unpleasant, painful, or difficult experience.",
            "Дуже неприємний або болісний досвід.",
          ],
          [
            [
              "Surviving the storm was a terrible ordeal for them.",
              "Пережити бурю було для них тяжким випробуванням.",
              "ordeal",
            ],
          ],
          { synonyms: ["trial"] },
        ),
      ],
    },
  },
  {
    reading: "/bæŋk/",
    context: "We walked along the bank until it got dark.",
    data: {
      ...EMPTY_WORD,
      lemma: "bank",
      senses: [
        sampleSense(
          "noun",
          ["берег"],
          ["The land along the side of a river.", "Суша вздовж річки."],
          [["We sat on the river bank.", "Ми сиділи на березі річки.", "bank"]],
          { synonyms: ["shore"] },
        ),
        sampleSense(
          "noun",
          ["банк"],
          ["A business that keeps and lends money.", null],
          [["I need to go to the bank.", "Мені треба в банк.", "bank"]],
          { domain: "finance" },
        ),
      ],
    },
  },
  {
    reading: "/laɪt/",
    data: {
      ...EMPTY_WORD,
      lemma: "light",
      forms: [{ name: "past", value: "lit" }],
      senses: [
        sampleSense(
          "noun",
          ["світло"],
          ["The brightness that lets you see things.", "Яскравість, завдяки якій ми бачимо."],
          [["The light in this room is soft.", "Світло в цій кімнаті м’яке.", "light"]],
          { antonyms: ["darkness"] },
        ),
        sampleSense(
          "adjective",
          ["легкий"],
          ["Not heavy.", "Який мало важить."],
          [["My bag is very light.", "Моя сумка дуже легка.", "light"]],
          { antonyms: ["heavy"] },
        ),
        sampleSense(
          "verb",
          ["запалювати"],
          ["To make something start burning.", "Робити так, щоб щось загорілося."],
          [["She lit a candle.", "Вона запалила свічку.", "lit"]],
        ),
        sampleSense(
          "verb",
          ["освітлювати"],
          ["To fill a place with brightness.", "Наповнювати місце світлом."],
          [["Two lamps lit the hall.", "Дві лампи освітлювали зал.", "lit"]],
          { synonyms: ["illuminate"], register: "formal" },
        ),
      ],
    },
  },
  {
    reading: "",
    data: {
      ...EMPTY_WORD,
      entryType: "idiom",
      lemma: "break the ice",
      literalTranslation: "зламати лід",
      senses: [
        sampleSense(
          "phrase",
          ["розрядити обстановку"],
          [
            "To make people feel more relaxed when they first meet.",
            "Допомогти людям почуватися невимушено під час знайомства.",
          ],
          [
            [
              "He told a joke to break the ice.",
              "Він пожартував, щоб розрядити обстановку.",
              "break the ice",
            ],
          ],
          { register: "informal" },
        ),
      ],
    },
  },
  {
    reading: "/əˈplaɪ/",
    data: {
      ...EMPTY_WORD,
      lemma: "apply",
      senses: [
        sampleSense(
          "verb",
          ["подавати заяву"],
          [
            "To ask for something in writing, such as a job.",
            "Письмово просити, наприклад, роботу.",
          ],
          [["She applied for a new job.", "Вона подала заяву на нову роботу.", "applied"]],
          { fixedPreposition: "for" },
        ),
        sampleSense(
          "verb",
          ["стосуватися"],
          ["To concern somebody or something.", "Мати відношення до когось або чогось."],
          [["The rule applies to everyone.", "Це правило стосується всіх.", "applies"]],
          { fixedPreposition: "to" },
        ),
      ],
    },
  },
];
