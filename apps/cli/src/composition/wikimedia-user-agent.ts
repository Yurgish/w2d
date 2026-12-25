import { version } from "#shared/version.ts";

/**
 * Wikimedia blocks programs that do not say how to reach their authors.
 * The id of the installation lets it block one user instead of everyone.
 */
export function wikimediaUserAgent(
  installId: string | undefined,
  contact: string | undefined,
): string {
  const parts = [
    "https://github.com/Yurgish/w2d",
    ...(installId === undefined ? [] : [`id ${installId}`]),
    ...(contact === undefined ? [] : [`contact ${contact}`]),
  ];
  return `words2deck/${version} (${parts.join("; ")})`;
}
