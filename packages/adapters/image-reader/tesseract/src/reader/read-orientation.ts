const NOT_TURNED = 1;
const HEADER_SIZE = 1000;

/** The orientation tag of EXIF, byte by byte: its id, type, and count, then the value. */
const BIG_ENDIAN = /\b1 18 0 3 0 0 0 1 0 ([1-8])\b/u;
const LITTLE_ENDIAN = /\b18 1 3 0 1 0 0 0 ([1-8]) 0\b/u;

/** A phone saves a photo as the sensor sees it and notes how to turn it: a number from 1 to 8. */
export function readOrientation(image: Uint8Array): number {
  const header = image.subarray(0, HEADER_SIZE).join(" ");
  const tag = BIG_ENDIAN.exec(header) ?? LITTLE_ENDIAN.exec(header);
  return tag ? Number(tag[1]) : NOT_TURNED;
}
