import type { AudioFile, Chosen } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";

/** Names the accent, and the author and the license, as CC BY-SA requires. */
export function formatAudioSource({ value, accent, source }: Chosen<AudioFile>): string {
  const { author, license, pageUrl } = value;
  const name = escapeHtml(source);
  const link = pageUrl?.startsWith("https://")
    ? `<a href="${escapeHtml(pageUrl).replaceAll('"', "%22")}">${name}</a>`
    : name;
  const credits = [accent, author, license].filter((credit) => credit !== null);
  return [...credits.map(escapeHtml), link].join(" · ");
}
