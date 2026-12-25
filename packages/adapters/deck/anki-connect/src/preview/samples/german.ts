import type { Sample } from "./sample.types.ts";
import { EMPTY_WORD, sampleSense } from "./sample-sense.ts";

export const germanSamples: readonly Sample[] = [
  {
    reading: "/haʊ̯s/",
    data: {
      ...EMPTY_WORD,
      lemma: "Haus",
      article: "das",
      gender: "n",
      forms: [{ name: "plural", value: "Häuser" }],
      inputFormNote: "Häuser — множина від Haus",
      senses: [
        sampleSense(
          "noun",
          ["будинок", "дім"],
          ["Ein Gebäude, in dem Menschen wohnen.", "Будівля, у якій живуть люди."],
          [
            ["Das Haus ist sehr alt.", "Будинок дуже старий.", "Haus"],
            ["Wir kaufen ein Haus.", "Ми купуємо будинок.", "Haus"],
          ],
          { synonyms: ["Gebäude"] },
        ),
      ],
    },
  },
  {
    reading: "/baŋk/",
    context: "Er sitzt jeden Tag auf derselben Bank im Park.",
    data: {
      ...EMPTY_WORD,
      lemma: "Bank",
      article: "die",
      gender: "f",
      forms: [{ name: "plural", value: "Bänke / Banken" }],
      senses: [
        sampleSense(
          "noun",
          ["лавка"],
          ["Ein langer Sitz für mehrere Personen.", "Довге сидіння для кількох людей."],
          [["Wir sitzen auf der Bank im Park.", "Ми сидимо на лавці в парку.", "Bank"]],
          { synonyms: ["Sitzbank"] },
        ),
        sampleSense(
          "noun",
          ["банк"],
          ["Ein Unternehmen, das Geld verwaltet.", null],
          [["Ich hole Geld von der Bank.", "Я беру гроші в банку.", "Bank"]],
          { synonyms: ["Geldinstitut"], domain: "Finanzen" },
        ),
      ],
    },
  },
  {
    reading: "/laʊ̯t/",
    data: {
      ...EMPTY_WORD,
      lemma: "laut",
      forms: [{ name: "comparative", value: "lauter" }],
      senses: [
        sampleSense(
          "adjective",
          ["гучний", "голосний"],
          ["So, dass man es weit hören kann.", "Такий, що його чути здалеку."],
          [["Die Musik ist zu laut.", "Музика надто гучна.", "laut"]],
          { antonyms: ["leise"] },
        ),
        sampleSense(
          "preposition",
          ["згідно з"],
          ["Nach dem, was jemand sagt oder schreibt.", "За чиїмись словами або текстом."],
          [["Laut Bericht ist alles in Ordnung.", "Згідно зі звітом, усе гаразд.", "Laut"]],
          { synonyms: ["gemäß"], register: "formal" },
        ),
      ],
    },
  },
  {
    reading: "",
    data: {
      ...EMPTY_WORD,
      entryType: "idiom",
      lemma: "Tomaten auf den Augen haben",
      literalTranslation: "мати помідори на очах",
      senses: [
        sampleSense(
          "phrase",
          ["не помічати очевидного"],
          ["Etwas nicht sehen, das alle anderen sehen.", "Не бачити того, що бачать усі."],
          [["Hast du Tomaten auf den Augen?", "Ти що, не бачиш?", "Hast", "Tomaten auf den Augen"]],
          { register: "informal" },
        ),
      ],
    },
  },
  {
    reading: "/tsuːk/",
    context:
      "Als der Zug mit einer Stunde Verspätung endlich in den Bahnhof einfuhr, war der Bahnsteig voll.",
    data: {
      ...EMPTY_WORD,
      lemma: "Zug",
      article: "der",
      gender: "m",
      forms: [
        { name: "plural", value: "Züge" },
        { name: "genitive", value: "des Zuges" },
      ],
      senses: [
        sampleSense(
          "noun",
          ["поїзд", "потяг"],
          [
            "Mehrere Wagen auf Schienen, die von einer Lokomotive gezogen werden.",
            "Кілька вагонів на рейках, які тягне локомотив.",
          ],
          [["Der Zug nach Berlin fährt um acht Uhr ab.", "Поїзд до Берліна о восьмій.", "Zug"]],
          { synonyms: ["Bahn", "Eisenbahn"] },
        ),
        sampleSense(
          "noun",
          ["протяг"],
          ["Ein kalter Luftstrom in einem Raum.", "Холодний потік повітря в кімнаті."],
          [["Mach das Fenster zu, hier ist Zug!", "Зачини вікно, тут протяг!", "Zug"]],
          { synonyms: ["Luftzug"] },
        ),
        sampleSense(
          "noun",
          ["хід"],
          ["Das Bewegen einer Figur in einem Brettspiel.", "Переміщення фігури в настільній грі."],
          [["Du bist am Zug.", "Твій хід.", "Zug"]],
          { domain: "Schach" },
        ),
        sampleSense(
          "noun",
          ["риса"],
          ["Eine typische Eigenschaft einer Person.", "Типова властивість людини."],
          [["Das ist ein schöner Zug von ihm.", "Це гарна його риса.", "Zug"]],
          { synonyms: ["Eigenschaft", "Charakterzug"], register: "formal" },
        ),
      ],
    },
  },
  {
    reading: "/ˈfʁɔɪ̯ən/",
    data: {
      ...EMPTY_WORD,
      lemma: "sich freuen",
      senses: [
        sampleSense(
          "verb",
          ["радіти"],
          ["Glücklich sein, weil etwas passiert ist.", "Бути щасливим через те, що сталося."],
          [["Ich freue mich über das Geschenk.", "Я радію подарунку.", "freue mich"]],
          { fixedPreposition: "über" },
        ),
        sampleSense(
          "verb",
          ["чекати з радістю"],
          ["Etwas Schönes erwarten.", "Очікувати на щось приємне."],
          [["Wir freuen uns auf den Urlaub.", "Ми з радістю чекаємо на відпустку.", "freuen uns"]],
          { fixedPreposition: "auf" },
        ),
      ],
    },
  },
];
