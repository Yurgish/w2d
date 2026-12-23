/** For tests: a RIFF WAV file with 16-bit PCM and a chunk the reader must skip. */
export function buildWav(
  sampleRate: number,
  channels: readonly Int16Array[],
  bits = 16,
): Uint8Array {
  const frames = channels[0]?.length ?? 0;
  const dataSize = frames * channels.length * 2;
  const extra = 3;
  const bytes = new Uint8Array(12 + 24 + 8 + extra + 1 + 8 + dataSize);
  const view = new DataView(bytes.buffer);
  const write = (offset: number, text: string) => {
    for (let index = 0; index < text.length; index++) {
      view.setUint8(offset + index, text.charCodeAt(index));
    }
  };
  write(0, "RIFF");
  view.setUint32(4, bytes.length - 8, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels.length, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels.length * 2, true);
  view.setUint16(32, channels.length * 2, true);
  view.setUint16(34, bits, true);
  write(36, "LIST");
  view.setUint32(40, extra, true);
  const data = 44 + extra + 1;
  write(data, "data");
  view.setUint32(data + 4, dataSize, true);
  for (let frame = 0; frame < frames; frame++) {
    channels.forEach((channel, index) => {
      view.setInt16(data + 8 + 2 * (frame * channels.length + index), channel[frame] ?? 0, true);
    });
  }
  return bytes;
}

export function tone(sampleRate: number, seconds: number): Int16Array {
  return Int16Array.from({ length: sampleRate * seconds }, (_, index) =>
    Math.round(8000 * Math.sin((2 * Math.PI * 440 * index) / sampleRate)),
  );
}
