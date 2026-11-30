"use strict";

const os = require("node:os");
const path = require("node:path");
const { mkdir, readFile, rename, chmod, unlink, writeFile } = require("node:fs/promises");
const { randomBytes } = require("node:crypto");

function getSettingsDirectory() {
  if (process.env.STORYTELLER_CONFIG_DIR) return path.resolve(process.env.STORYTELLER_CONFIG_DIR);
  if (process.platform === "win32") {
    return path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "DemonTheFallenStoryteller");
  }
  return path.join(os.homedir(), ".config", "demon-the-fallen-storyteller");
}

function getSettingsPath() {
  return path.join(getSettingsDirectory(), "settings.json");
}

async function readSettings() {
  try {
    const data = await readFile(getSettingsPath(), "utf8");
    if (data.length > 16_384) throw new Error("Saved provider settings file is too large.");
    const parsed = JSON.parse(data);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Saved provider settings are invalid.");
    return parsed;
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function writeSettings(settings) {
  const directory = getSettingsDirectory();
  const destination = getSettingsPath();
  const temporary = path.join(directory, `.settings-${randomBytes(8).toString("hex")}.tmp`);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  if (process.platform !== "win32") await chmod(directory, 0o700);
  const contents = `${JSON.stringify(settings, null, 2)}\n`;
  try {
    await writeFile(temporary, contents, { encoding: "utf8", mode: 0o600, flag: "wx" });
    if (process.platform !== "win32") await chmod(temporary, 0o600);
    await rename(temporary, destination);
    if (process.platform !== "win32") await chmod(destination, 0o600);
  } catch (error) {
    // Best-effort cleanup is limited to the uniquely named temp file created above.
    try {
      await unlink(temporary);
    } catch {}
    throw error;
  }
}

module.exports = { getSettingsDirectory, getSettingsPath, readSettings, writeSettings };
