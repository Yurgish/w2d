import { escapeHtml } from "./escape-html.ts";

export function formatList(items: readonly string[]): string {
  const escaped = items.map(escapeHtml);
  if (escaped.length === 1) {
    return escaped.join("");
  }
  return `<ol>${escaped.map((item) => `<li>${item}</li>`).join("")}</ol>`;
}
