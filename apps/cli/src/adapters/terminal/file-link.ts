import { pathToFileURL } from "node:url";

const LINK_PROGRAMS = new Set(["vscode", "iTerm.app", "WezTerm"]);

/** A path to click on (OSC 8) in the terminals known to support it; elsewhere the codes would be printed. */
export function fileLink(path: string, env: NodeJS.ProcessEnv): string {
  if (!canShowLinks(env)) {
    return path;
  }
  const url = pathToFileURL(path).href;
  return `\u001B]8;;${url}\u001B\\${path}\u001B]8;;\u001B\\`;
}

function canShowLinks(env: NodeJS.ProcessEnv): boolean {
  // Windows Terminal sets WT_SESSION; GNOME Terminal and others on VTE 0.50+ set VTE_VERSION.
  return (
    Boolean(env.WT_SESSION) ||
    LINK_PROGRAMS.has(env.TERM_PROGRAM ?? "") ||
    Number(env.VTE_VERSION) >= 5000
  );
}
