import type { HtmlElement } from "./html-element.types.ts";

/** Without text and comments. */
export function childElements({ children }: Pick<HtmlElement, "children">): HtmlElement[] {
  return children.filter((node) => "attribs" in node);
}

export function hasClass({ attribs }: HtmlElement, name: string): boolean {
  return (attribs.class ?? "").split(/\s+/u).includes(name);
}
