import { globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";

const scopes = globSync("{apps/*,packages/core,packages/adapters/*/*}/package.json", {
  cwd: import.meta.dirname,
}).map((path) =>
  path.startsWith("apps")
    ? basename(dirname(path))
    : JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")).name.replace("@w2d/", ""),
);

/** Trailers that AI tools add to a commit: the history keeps only the people who wrote it. */
const AI_TRAILER =
  /^(?:co-authored-by:.*\b(?:claude|anthropic|copilot|openai|codex|cursor|gemini|devin)\b.*|claude-session:.*)$/imu;

export default {
  extends: ["@commitlint/config-conventional"],
  plugins: [
    {
      rules: {
        "no-ai-trailers": ({ raw }) => [
          !AI_TRAILER.test(raw ?? ""),
          "remove the trailer that an AI tool added (Co-Authored-By, Claude-Session)",
        ],
      },
    },
  ],
  rules: {
    "no-ai-trailers": [2, "always"],
    "scope-enum": [2, "always", scopes],
    "type-enum": [2, "always", ["feat", "fix", "refactor", "test", "docs", "ci", "chore"]],
  },
};
