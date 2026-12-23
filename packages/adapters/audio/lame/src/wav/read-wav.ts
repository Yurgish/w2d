import type { Result } from "@w2d/core";
import { err, ok } from "@w2d/core";
import type { PcmAudio } from "./pcm-audio.types.ts";

const PCM_FORMAT = 1;
const BITS = 16;

/** Reads a RIFF WAV file with 16-bit PCM in one or two channels: what voice programs write. */
export function readWav(data: Uint8Array): Result<PcmAudio, string> {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  if (data.byteLength < 12 || text(data, 0) !== "RIFF" || text(data, 8) !== "WAVE") {
    return err("not a WAV file");
  }
  let format: { channels: number; sampleRate: number } | undefined;
  for (let offset = 12; offset + 8 <= data.byteLength; ) {
    const id = text(data, offset);
    const size = view.getUint32(offset + 4, true);
    const body = offset + 8;
    if (id === "fmt ") {
      const isPcm = view.getUint16(body, true) === PCM_FORMAT;
      const channels = view.getUint16(body + 2, true);
      if (!isPcm || view.getUint16(body + 14, true) !== BITS || channels < 1 || channels > 2) {
        return err("only 16-bit PCM in one or two channels is supported");
      }
      format = { channels, sampleRate: view.getUint32(body + 4, true) };
    } else if (id === "data") {
      if (format === undefined) {
        return err("the data comes before the format");
      }
      const end = Math.min(body + size, data.byteLength);
      return ok({
        sampleRate: format.sampleRate,
        channels: split(view, body, end, format.channels),
      });
    }
    // Chunks are padded to an even size.
    offset = body + size + (size % 2);
  }
  return err("no audio data");
}

function text(data: Uint8Array, offset: number): string {
  return String.fromCharCode(...data.subarray(offset, offset + 4));
}

function split(view: DataView, start: number, end: number, count: number): Int16Array[] {
  const frames = Math.floor((end - start) / (2 * count));
  const channels = Array.from({ length: count }, () => new Int16Array(frames));
  for (let frame = 0; frame < frames; frame++) {
    channels.forEach((channel, index) => {
      channel[frame] = view.getInt16(start + 2 * (frame * count + index), true);
    });
  }
  return channels;
}
