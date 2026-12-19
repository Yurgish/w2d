import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { DeckError } from "@w2d/core";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { diagnoseDeckError } from "./diagnose-deck-error.ts";

const URL = "http://127.0.0.1:8765";
const REMOTE_URL = "http://192.168.0.5:8765";
const closed: DeckError = { code: "unavailable", message: "No answer" };

let folder: string;
beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), "w2d-"));
});
afterEach(() => rm(folder, { recursive: true }));

const diagnose = (error = closed, url = URL) =>
  diagnoseDeckError(error, url, {
    platform: "linux",
    home: folder,
    env: { ANKI_BASE: join(folder, "Anki2") },
  });

describe("diagnoseDeckError", () => {
  it("sees that Anki has no data", () => {
    expect(diagnose()).toEqual({ code: "anki_not_installed", detail: "No answer" });
  });

  it("sees that Anki does not have AnkiConnect", async () => {
    await mkdir(join(folder, "Anki2"));
    expect(diagnose()).toEqual({ code: "anki_connect_missing", detail: "No answer" });
  });

  it("takes Anki for closed when everything is installed", async () => {
    await mkdir(join(folder, "Anki2", "addons21", "2055492159"), { recursive: true });
    expect(diagnose()).toEqual({
      code: "anki_unavailable",
      url: URL,
      isLocal: true,
      detail: "No answer",
    });
  });

  it("does not look at this computer for other errors and other servers", () => {
    expect(diagnose({ code: "unauthorized", message: "No key" })).toEqual({
      code: "anki_unauthorized",
      detail: "No key",
    });
    expect(diagnose(closed, REMOTE_URL)).toMatchObject({
      code: "anki_unavailable",
      isLocal: false,
    });
  });
});
