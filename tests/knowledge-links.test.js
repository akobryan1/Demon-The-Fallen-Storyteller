"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { access, readFile, readdir } = require("node:fs/promises");

const KNOWLEDGE_ROOT = path.join(__dirname, "..", "knowledge");

async function markdownFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await markdownFiles(fullPath));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) files.push(fullPath);
  }
  return files;
}

test("knowledge-base relative Markdown links resolve to local files", async () => {
  const missing = [];
  for (const file of await markdownFiles(KNOWLEDGE_ROOT)) {
    const content = await readFile(file, "utf8");
    for (const match of content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      const href = match[1].trim().replace(/^<|>$/g, "");
      if (/^(?:[a-z]+:|\/\/|#)/i.test(href)) continue;
      const target = decodeURIComponent(href.split(/[?#]/, 1)[0]);
      if (!target) continue;
      try {
        await access(path.resolve(path.dirname(file), target));
      } catch {
        missing.push(`${path.relative(path.dirname(KNOWLEDGE_ROOT), file).replace(/\\/g, "/")}: ${href}`);
      }
    }
  }
  assert.deepEqual(missing, [], `broken knowledge links: ${missing.join("; ")}`);
});
