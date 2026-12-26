import type { ClipboardDoubt } from "#adapters/clipboard/clipboard.types.ts";

const PREVIEW_LENGTH = 300;

export function formatCopied(text: string): string {
  const copied = text.trim();
  const preview =
    copied.length > PREVIEW_LENGTH
      ? `${copied.slice(0, PREVIEW_LENGTH)}… (${copied.length} characters)`
      : copied;
  return `From the clipboard:\n${preview}`;
}

export function describeDoubt(doubt: ClipboardDoubt): string {
  switch (doubt) {
    case "long":
      return "This text is long";
    case "private":
      return "This looks like a password, a key, an address, or a link";
  }
}
