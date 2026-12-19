import type { parseDocument } from "htmlparser2";

type HtmlNode = ReturnType<typeof parseDocument>["children"][number];

export type HtmlElement = Extract<HtmlNode, { readonly attribs: object }>;
