/** Sorts by time. Without colons, because Windows does not allow them in names. */
export function backupName(at: Date): string {
  return at.toISOString().replaceAll(/[:.]/gu, "-");
}
