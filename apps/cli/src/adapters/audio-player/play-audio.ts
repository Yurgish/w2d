import { spawn } from "node:child_process";
import { openPage } from "#adapters/terminal/open-page.ts";

interface Player {
  readonly command: string;
  readonly args: (path: string) => string[];
}

/** MCI is in every Windows and plays MP3 and WAV without a window. */
const WINDOWS_PLAYER = (path: string) =>
  [
    `$code = '[DllImport("winmm.dll")] public static extern int mciSendString(string c, System.Text.StringBuilder r, int l, IntPtr h);'`,
    "$mci = Add-Type -MemberDefinition $code -Name Mci -Namespace W2d -PassThru",
    `if ($mci::mciSendString('open "${path.replaceAll("'", "''")}" type mpegvideo alias w2d', $null, 0, 0) -ne 0) { exit 1 }`,
    "$played = $mci::mciSendString('play w2d wait', $null, 0, 0)",
    "[void]$mci::mciSendString('close w2d', $null, 0, 0)",
    "exit $played",
  ].join("; ");

const PLAYERS: Partial<Record<NodeJS.Platform, readonly Player[]>> = {
  win32: [
    { command: "powershell.exe", args: (path) => ["-NoProfile", "-Command", WINDOWS_PLAYER(path)] },
  ],
  darwin: [{ command: "afplay", args: (path) => [path] }],
};

const LINUX_PLAYERS: readonly Player[] = [
  { command: "ffplay", args: (path) => ["-nodisp", "-autoexit", "-loglevel", "quiet", path] },
  { command: "mpv", args: (path) => ["--no-video", "--really-quiet", path] },
  { command: "mpg123", args: (path) => ["-q", path] },
  { command: "paplay", args: (path) => [path] },
];

/**
 * Plays a file in the terminal, or opens it in the program the system chooses.
 * `opened` cannot tell whether that program played it.
 */
export async function playAudio(
  path: string,
  platform: NodeJS.Platform,
): Promise<"played" | "opened"> {
  for (const player of PLAYERS[platform] ?? LINUX_PLAYERS) {
    if (await runs(player, path)) {
      return "played";
    }
  }
  openPage(path, platform);
  return "opened";
}

function runs({ command, args }: Player, path: string): Promise<boolean> {
  return new Promise((resolve) => {
    const child = spawn(command, args(path), { stdio: "ignore", windowsHide: true });
    child.on("error", () => resolve(false));
    child.on("exit", (code) => resolve(code === 0));
  });
}
