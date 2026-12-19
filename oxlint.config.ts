import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: cloudflare.ignorePatterns,
  // `pnpm typecheck` does this with the settings of each package.
  options: { typeCheck: false },
  rules: {
    // Biome is responsible for style.
    curly: "off",
    "import/consistent-type-specifier-style": "off",
    "typescript/array-type": "off",

    // Matters of taste, or too strict here: e.g. AnkiConnect parameters differ for every action.
    "@nkzw/no-instanceof": "off",
    "quality/no-chained-type-assertions": "off",
    "quality/no-unsafe-dictionary-type": "off",
    "unicorn/consistent-function-scoping": "off",
    "unicorn/numeric-separators-style": "off",
    "unicorn/prefer-string-raw": "off",
  },
  overrides: [
    { files: ["apps/evals/**"], rules: { "no-console": "off" } },
    {
      // Tests use partial data on purpose.
      files: ["**/*.test.ts", "apps/cli/src/terminal/stub-terminal.ts"],
      rules: { "typescript/no-unsafe-type-assertion": "off" },
    },
    {
      // A test helper, and a parser of error bodies that have no type.
      files: [
        "apps/cli/src/terminal/stub-terminal.ts",
        "packages/adapters/llm/openai-compatible/src/provider/to-llm-error.ts",
      ],
      rules: {
        "typescript/no-unsafe-argument": "off",
        "typescript/no-unsafe-assignment": "off",
        "typescript/no-unsafe-member-access": "off",
        "typescript/no-unsafe-return": "off",
      },
    },
  ],
});
