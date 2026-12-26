/** Like `win32-x64`. Linux also has the name of its C library, because native modules depend on it. */
export function readSystem({ platform, arch, report }: NodeJS.Process): string {
  if (platform !== "linux") {
    return `${platform}-${arch}`;
  }
  return `${platform}-${arch}-${hasGlibc(report.getReport()) ? "gnu" : "musl"}`;
}

function hasGlibc(report: object): boolean {
  const header: unknown = "header" in report ? report.header : undefined;
  return typeof header === "object" && header !== null && "glibcVersionRuntime" in header;
}
