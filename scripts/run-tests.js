"use strict";

const { spawnSync } = require("node:child_process");

process.env.STORYTELLER_DISABLE_LOCAL_EMBEDDINGS = "1";
const result = spawnSync(process.execPath, ["--test", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: process.env,
});

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
