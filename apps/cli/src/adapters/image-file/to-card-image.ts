import type { ImageFile, Result } from "@w2d/core";
import { err, ok } from "@w2d/core";

/** Anki copies every picture to all devices of the user. */
const MAX_BYTES = 5 * 1024 * 1024;

/** What the files start with, in hex; WebP has its size between two marks. */
const FORMATS: readonly (readonly [extension: string, start: RegExp])[] = [
  ["png", /^89504e47/u],
  ["jpg", /^ffd8ff/u],
  ["gif", /^47494638/u],
  ["webp", /^52494646.{8}57454250/u],
];

export type NoCardImage = "too_big" | "unknown_format";

export function toCardImage(data: Uint8Array): Result<ImageFile, NoCardImage> {
  if (data.length > MAX_BYTES) {
    return err("too_big");
  }
  const start = Buffer.from(data.subarray(0, 12)).toString("hex");
  const format = FORMATS.find(([, mark]) => mark.test(start));
  return format ? ok({ data, extension: format[0] }) : err("unknown_format");
}
