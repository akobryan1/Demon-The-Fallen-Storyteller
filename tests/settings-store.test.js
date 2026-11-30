"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const os = require("node:os");
const path = require("node:path");
const { mkdtemp, readFile, rm, stat } = require("node:fs/promises");
const { getSettingsPath, readSettings, writeSettings } = require("../settings-store.js");

test("persists provider/resource settings and an explicitly remembered key outside the workspace", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "dtf-settings-"));
  const previousDirectory = process.env.STORYTELLER_CONFIG_DIR;
  process.env.STORYTELLER_CONFIG_DIR = directory;
  try {
    const settings = {
      provider: "azure-foundry",
      resourceName: "chronicle-resource",
      azureEndpointType: "foundry",
      model: "storyteller-deployment",
      apiKey: "test-secret-value",
    };
    await writeSettings(settings);
    assert.deepEqual(await readSettings(), settings);
    assert.equal(path.dirname(getSettingsPath()), directory);
    assert.match(await readFile(getSettingsPath(), "utf8"), /"resourceName": "chronicle-resource"/);
    if (process.platform !== "win32") {
      const mode = (await stat(getSettingsPath())).mode & 0o777;
      assert.equal(mode, 0o600);
    }
  } finally {
    if (previousDirectory === undefined) delete process.env.STORYTELLER_CONFIG_DIR;
    else process.env.STORYTELLER_CONFIG_DIR = previousDirectory;
    await rm(directory, { recursive: true, force: true });
  }
});

test("returns no saved settings when the per-user config file does not exist", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "dtf-settings-empty-"));
  const previousDirectory = process.env.STORYTELLER_CONFIG_DIR;
  process.env.STORYTELLER_CONFIG_DIR = directory;
  try {
    assert.equal(await readSettings(), null);
  } finally {
    if (previousDirectory === undefined) delete process.env.STORYTELLER_CONFIG_DIR;
    else process.env.STORYTELLER_CONFIG_DIR = previousDirectory;
    await rm(directory, { recursive: true, force: true });
  }
});
