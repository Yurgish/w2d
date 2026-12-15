import { expect, it } from "vitest";
import { parseEntry } from "./parse-entry.ts";

it.each([
  ["give up", { text: "give up" }],
  ["bank | We sat on the river bank", { text: "bank", context: "We sat on the river bank" }],
  ["bank|We sat | there", { text: "bank", context: "We sat | there" }],
  ["bank |", { text: "bank" }],
  ["| We sat there", { text: "", context: "We sat there" }],
])("reads %j", (line, expected) => {
  expect(parseEntry(line)).toEqual(expected);
});
