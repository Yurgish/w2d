export interface Playback {
  /** `opened`: the system program got the file, and it cannot be told whether it played. */
  readonly ended: Promise<"played" | "opened">;
  /** Stops the sound at once; a program of the system plays on. */
  stop(): void;
}
