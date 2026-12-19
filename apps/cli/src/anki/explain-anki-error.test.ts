import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { DeckError } from "@w2d/core";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { explainAnkiError } from "./explain-anki-error.ts";

const URL = "http://127.0.0.1:8765";
const closed: DeckError = { code: "unavailable", message: "No answer" };

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(folder, { recursive: true }));

const explain = (error = closed, url = URL) =>
  explainAnkiError(error, url, {
    platform: "linux",
    home: folder,
    env: { ANKI_BASE: join(folder, "Anki2") },
  });

describe("explainAnkiError", () => {
  it("offers to install Anki when it has no data", () => {
    expect(explain()).toMatchObject({
      message: expect.stringContaining("not installed"),
      page: "https://apps.ankiweb.net",
    });
  });

  it("gives the code of AnkiConnect when Anki does not have it", async () => {
    await mkdir(join(folder, "Anki2"));
    expect(explain()).toMatchObject({
      message: expect.stringContaining("2055492159"),
      page: "https://ankiweb.net/shared/info/2055492159",
    });
  });

  it("asks to open Anki when everything is installed", async () => {
    await mkdir(join(folder, "Anki2", "addons21", "2055492159"), { recursive: true });
    expect(explain()).toEqual({ message: expect.stringContaining("open it") });
  });

  it("does not look at this computer for other errors and other servers", () => {
    expect(explain({ code: "unauthorized", message: "No key" }).message).toContain(
      "W2D_ANKI_API_KEY",
    );
    expect(explain(closed, "http://192.168.0.5:8765").page).toBeUndefined();
  });
});
