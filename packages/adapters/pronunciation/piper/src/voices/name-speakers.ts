/** The name of each speaker by its number; the number itself if the voice gives no name. */
export function nameSpeakers(count: number, numbers: Readonly<Record<string, number>>): string[] {
  const names = new Map(Object.entries(numbers).map(([name, number]) => [number, name]));
  return Array.from({ length: count }, (_, number) => names.get(number) ?? String(number));
}
