import { DomUtils, parseDocument } from "htmlparser2";
import { childElements, hasClass } from "./html-element.ts";
import type { HtmlElement } from "./html-element.types.ts";
import type { Section } from "./section.types.ts";

/** Sections of one language on a page, in their order. */
export function splitSections(html: string, languageTitle: string): readonly Section[] {
  const article = DomUtils.findOne(
    (element) => hasClass(element, "mw-parser-output"),
    [parseDocument(html)],
  );
  if (!article) {
    return [];
  }

  const sections: (Section & { content: HtmlElement[] })[] = [];
  for (const element of childElements(article)) {
    const heading = readHeading(element);
    if (heading) {
      sections.push({ ...heading, content: [] });
    } else {
      sections.at(-1)?.content.push(element);
    }
  }

  const start = sections.findIndex(({ level, title }) => level === 2 && title === languageTitle);
  if (start === -1) {
    return [];
  }
  const end = sections.findIndex(({ level }, index) => index > start && level === 2);
  return sections.slice(start + 1, end === -1 ? undefined : end);
}

function readHeading(element: HtmlElement): { title: string; level: number } | undefined {
  if (!hasClass(element, "mw-heading")) {
    return undefined;
  }
  const heading = childElements(element).find(({ name }) => /^h[2-6]$/u.test(name));
  return heading
    ? { title: DomUtils.textContent(heading).trim(), level: Number(heading.name.slice(1)) }
    : undefined;
}
