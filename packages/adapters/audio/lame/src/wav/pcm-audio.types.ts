export interface PcmAudio {
  readonly sampleRate: number;
  /** One array of 16-bit samples for each channel. */
  readonly channels: readonly Int16Array[];
}
