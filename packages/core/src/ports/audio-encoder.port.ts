import type { AudioFile } from "#domain/pronunciation/word-entry.types.ts";
import type { Result } from "#domain/shared/result.ts";

export interface AudioEncoderError {
  readonly code: "unsupported" | "failed";
  readonly message: string;
}

/** Makes audio files smaller and the same format, whatever source they came from. */
export interface AudioEncoder {
  /** Without a dot, e.g. `mp3`. A file in it is kept as it is. */
  readonly extension: string;
  encode(file: AudioFile): Promise<Result<AudioFile, AudioEncoderError>>;
}
