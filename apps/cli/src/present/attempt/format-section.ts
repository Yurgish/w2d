export function formatSection(title: string, items: readonly string[]): string[] {
  const lines = items.flatMap((item) => item.split("\n")).map((line) => `      ${line}`);
  return [`  ${title}`, ...lines];
}
