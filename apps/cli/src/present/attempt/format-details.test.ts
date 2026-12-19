import { expect, it } from "vitest";
import { stubAttempt, stubNote } from "#testing/stub-attempt.ts";
import { formatDetails } from "./format-details.ts";

it("shows the original error and the full answers of the AI", () => {
  const attempt = stubAttempt({
    ai: [
      { purpose: "analysis", error: { code: "unavailable", message: "timeout" } },
      { purpose: "analysis", answer: { lemma: "bow" }, problem: "no senses" },
    ],
    result: { status: "failed", error: { code: "anki_not_installed", detail: "fetch failed" } },
  });
  expect(formatDetails(attempt)).toEqual([
    "  Original error:",
    "      anki_not_installed: fetch failed",
    "  AI answer 2 of 2, analysis:",
    "      {",
    '        "lemma": "bow"',
    "      }",
  ]);
});

it("shows the error of every card that was not added", () => {
  const failed = { status: "failed" as const, translations: [["уклін"]] };
  const attempt = stubAttempt({
    result: {
      status: "finished",
      notes: [
        stubNote(),
        { ...failed, error: { code: "rejected", detail: "no such deck" } },
        { ...failed, error: { code: "skipped" } },
      ],
    },
  });
  expect(formatDetails(attempt)).toEqual([
    "  Original error:",
    "      rejected: no such deck",
    "  Original error:",
    "      skipped",
  ]);
});

it("is empty when there is nothing to add", () => {
  expect(formatDetails(stubAttempt())).toEqual([]);
});
