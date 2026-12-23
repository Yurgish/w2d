import type { AudioFile, Chosen } from "@w2d/core";
import { escapeHtml } from "./escape-html.ts";

/** Names the accent, the author, and the license, as CC BY-SA requires, and says when a voice program made the file. */
export function formatAudioSource({ value, accent, source }: Chosen<AudioFile>): string {
  const { author, license, pageUrl, synthetic } = value;
  const name = escapeHtml(source);
  const link = pageUrl?.startsWith("https://")
    ? `<a href="${escapeHtml(pageUrl).replaceAll('"', "%22")}">${name}</a>`
    : name;
  const credits = [synthetic ? "Synthetic voice" : null, accent, author, license].filter(
    (credit) => credit !== null,
  );
  return [...credits.map(escapeHtml), link].join(" · ");
}
