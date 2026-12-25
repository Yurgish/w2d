/** "1 angry", or just the number when the voice gives no name. */
export function nameSpeaker(speakers: readonly string[], number: number): string {
  const name = speakers[number];
  return name === undefined || name === String(number) ? String(number) : `${number} ${name}`;
}
