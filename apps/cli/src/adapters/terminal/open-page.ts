import { spawn } from "node:child_process";

const OPENERS: Partial<Record<NodeJS.Platform, string>> = {
  win32: "explorer.exe",
  darwin: "open",
};

/** Only for addresses and paths from the code. If there is no program for them, nothing happens. */
export function openPage(url: string, platform: NodeJS.Platform): void {
  const opener = OPENERS[platform] ?? "xdg-open";
  const child = spawn(opener, [url], { detached: true, stdio: "ignore" });
  child.on("error", () => undefined);
  child.unref();
}
