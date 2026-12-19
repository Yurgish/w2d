import { readdirSync } from "node:fs";

const scopes = ["apps", "packages"].flatMap((folder) =>
  readdirSync(new URL(folder, import.meta.url)),
);

export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [2, "always", scopes],
    "type-enum": [2, "always", ["feat", "fix", "refactor", "test", "docs", "ci", "chore"]],
  },
};
