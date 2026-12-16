import type { HtmlElement } from "./html-element.types.ts";

export interface Section {
  readonly title: string;
  /** 2 for a language, deeper for its parts. */
  readonly level: number;
  /** Everything up to the next heading of any level. */
  readonly content: readonly HtmlElement[];
}
