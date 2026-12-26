interface TrainedLanguage {
  /** Tesseract has codes of its own. */
  readonly code: string;
  readonly sha256: string;
}

/**
 * By a BCP 47 code, with the script only where a language has several.
 * Hashes are from https://data.jsdelivr.com/v1/packages/npm/@tesseract.js-data/<code>@1.0.0?structure=flat
 */
export const TRAINED_LANGUAGES: Readonly<Record<string, TrainedLanguage>> = {
  en: { code: "eng", sha256: "RbTLNGckrBd08cNvQvGCuIe82yjr5j5v/5CsQfP8/5E=" },
  de: { code: "deu", sha256: "MGxCgNDL7Ub7/3J0hr1DuScwGBuugPVpQaCR82O98os=" },
  uk: { code: "ukr", sha256: "6ieJoK2Z/4S/0lKnQQoehmGnvFrKpBVz0jtUtxRGqkw=" },
  es: { code: "spa", sha256: "QL5S+XtdTrdGAHPcH5TNVGsnFQMzwL+FTtfnEy22vOs=" },
  fr: { code: "fra", sha256: "1hETlnKzdSxwl+Zx5KHZIJ39N/KusIHvZIf7ozUeklU=" },
  it: { code: "ita", sha256: "9wL8+tKXzgKO3jYm0UZ7Z5OfI/8jWV+brdVGgc8lpNM=" },
  pt: { code: "por", sha256: "2s68E4bdqvg4n4EJQjbMoNaQiXzeaT1Iy9qogchuK0w=" },
  pl: { code: "pol", sha256: "og/exP+Z2PjoTHCNo+QqTpNcJoYwVaDtiK71xmpZuRs=" },
  nl: { code: "nld", sha256: "otkEtt3E/rDTHs/Nc2GlVBAueqLieMVPT8Ap4NCBVXE=" },
  cs: { code: "ces", sha256: "HqM6i2+anBimquRKce2ga7/cIG/lPPH8gSH7dN75kWY=" },
  sv: { code: "swe", sha256: "tg2f6n5XDRHW/fJsjQ7x1jtJIiMTdzzmZ3ftCPog3Fo=" },
  da: { code: "dan", sha256: "avGgfCKJS3KOvHXw/QyFGeygAs+rbakD601i4k8WOrw=" },
  fi: { code: "fin", sha256: "E4xZ9qC+9o/ZjYuvVlR39c21GYv8SmjlWO/TtqV6yt0=" },
  hu: { code: "hun", sha256: "mf6xrGGN3TmULWRvHfeS5b1FBN9F4e9o5H31HbR2ou0=" },
  ro: { code: "ron", sha256: "PC9VC2Np9DJUrfY3z+EIjHtvr/PQOCVVIZMVESokWCo=" },
  sk: { code: "slk", sha256: "g5NQUJwG5JhEjjXOn68T4ksoFQstXMObkAp1HFAJEn8=" },
  tr: { code: "tur", sha256: "OEug3CgEBFG3gY19YOCojfDTAD+loB1xOkaHebw9jAQ=" },
  el: { code: "ell", sha256: "6KKTq7OY7EeRdsFXWu8k4rrLBhHHE/P6mW+X8M2Zb7M=" },
  ja: { code: "jpn", sha256: "K2Pr+/FITeSgjOU7Ke+YocF2WKk8vTistmXX0xbQvog=" },
  ko: { code: "kor", sha256: "eMISdqsUybtzTYO+EFXZ/lRppOfpd8Ua04W+VzfmESY=" },
  no: { code: "nor", sha256: "bF2RpbaE2jh7/PFrOLro2UdxgS3J73BrQTxyjKHTfJM=" },
  nb: { code: "nor", sha256: "bF2RpbaE2jh7/PFrOLro2UdxgS3J73BrQTxyjKHTfJM=" },
  "zh-Hans": { code: "chi_sim", sha256: "uKI/EMfeUAiR60WKitycxYq38kLwi30Un16a6krV23w=" },
  "zh-Hant": { code: "chi_tra", sha256: "Ef4mENqwXYqIDQLxk85wID9MS74GG5h9VSmiwDiiJ0M=" },
};
