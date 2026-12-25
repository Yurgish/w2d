/** FNV-1a: short and fast. It tells contents apart, but protects from nothing. */
export function fnv1a(data: Uint8Array): string {
  let value = 0x811c9dc5;
  for (const byte of data) {
    value = Math.imul(value ^ byte, 0x01000193);
  }
  return (value >>> 0).toString(16).padStart(8, "0");
}
