import { Mp3Encoder } from "@breezystack/lamejs";
import type { PcmAudio } from "#wav/pcm-audio.types.ts";

/** LAME takes this many samples at a time. */
const FRAME = 1152;

export function encodeMp3({ sampleRate, channels }: PcmAudio, kbps: number): Uint8Array {
  const [left = new Int16Array(), right] = channels;
  const encoder = new Mp3Encoder(channels.length, sampleRate, kbps);
  const parts: Uint8Array[] = [];
  for (let start = 0; start < left.length; start += FRAME) {
    const end = start + FRAME;
    parts.push(encoder.encodeBuffer(left.subarray(start, end), right?.subarray(start, end)));
  }
  parts.push(encoder.flush());
  return join(parts);
}

function join(parts: readonly Uint8Array[]): Uint8Array {
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}
