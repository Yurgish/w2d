import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { startFakeAi } from "./fake-ai.ts";
import { startFakeAnki } from "./fake-anki.ts";

const PROGRAM = fileURLToPath(new URL("../../index.ts", import.meta.url));
const REDIRECT = pathToFileURL(fileURLToPath(new URL("./redirect-ai.ts", import.meta.url))).href;

export interface Finished {
  /** `null` if the program was killed. */
  readonly code: number | null;
  readonly output: string;
}

/** The real program in its own process, with a fake AI, a fake Anki, and settings of its own. */
export async function openPlayground() {
  const [ai, anki, folder] = await Promise.all([
    startFakeAi(),
    startFakeAnki(),
    mkdtemp(join(tmpdir(), "w2d-")),
  ]);
  const listPath = join(folder, "words.txt");
  await mkdir(join(folder, "w2d"));
  await writeFile(
    join(folder, "w2d", "config.json"),
    JSON.stringify({
      profile: { nativeLang: "uk", learningLang: "en" },
      llm: { provider: "ollama", limits: { ollama: { parallel: 3, pauseSeconds: 1 } } },
      anki: { url: anki.url },
      pronunciation: { sources: [] },
    }),
  );

  function start(args: readonly string[]) {
    const program = spawn(
      process.execPath,
      ["--conditions=@w2d/source", `--import=${REDIRECT}`, PROGRAM, ...args],
      {
        env: {
          ...withoutOwnSettings(process.env),
          APPDATA: folder,
          XDG_CONFIG_HOME: folder,
          W2D_TEST_AI: ai.url,
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let output = "";
    const collect = (part: Buffer) => {
      output += part.toString();
    };
    program.stdout.on("data", collect);
    program.stderr.on("data", collect);
    const finished = new Promise<Finished>((resolve, reject) => {
      program.on("error", reject);
      program.on("close", (code) => resolve({ code, output }));
    });
    return { finished, kill: () => void program.kill("SIGKILL") };
  }

  return {
    ai,
    anki,
    start,
    run: (...args: string[]) => start(args).finished,
    async runList(list: string | Uint8Array) {
      await writeFile(listPath, list);
      return start(["add", "--file", listPath]).finished;
    },
    saveStyles: (css: string) => writeFile(join(folder, "w2d", "cards.css"), css),
    /** Writes the list but does not start the program. */
    async saveList(words: readonly string[]) {
      await writeFile(listPath, words.join("\n"));
      return listPath;
    },
    hasLeftWords: () =>
      readFile(join(folder, "w2d", "left.jsonl")).then(
        () => true,
        () => false,
      ),
    async close() {
      ai.close();
      anki.close();
      await rm(folder, { recursive: true, maxRetries: 5 });
    },
  };
}

function withoutOwnSettings(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(env).filter(([name]) => !name.startsWith("W2D_")));
}
