"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { archiveCurrentScene, retrieveRelevantMemories } = require("../campaign-memory.js");

test("archiving a scene preserves its separate record and clears only active scene fields", () => {
  let id = 0;
  const session = {
    id: "chapter-1",
    sceneState: "The observatory roof, at midnight.",
    sceneSummary: "Mara found a bloodied telescope and heard footsteps below.",
    summary: "The investigation has begun.",
    sceneMemories: [],
  };

  const memory = archiveCurrentScene(session, () => `scene-${++id}`, 1234);

  assert.equal(memory.id, "scene-1");
  assert.equal(memory.summary, "Mara found a bloodied telescope and heard footsteps below.");
  assert.equal(memory.sceneState, "The observatory roof, at midnight.");
  assert.equal(session.sceneSummary, "");
  assert.equal(session.sceneState, "");
  assert.equal(session.summary, "The investigation has begun.");
  assert.equal(session.sceneMemories.length, 1);
});

test("archived scenes are retrieved by relevance across chapter sessions with a bounded result count", () => {
  const sessions = Array.from({ length: 5 }, (_, index) => ({
    id: `chapter-${index}`,
    sceneMemories: [{
      id: `scene-${index}`,
      title: `Scene ${index}`,
      summary: index === 3 ? "Mara discovered the observatory telescope was marked with a blood sigil." : `A quiet market conversation number ${index}.`,
      sceneState: "Los Angeles at night.",
      createdAt: 1000 + index,
    }],
  }));

  const results = retrieveRelevantMemories(sessions, "Who marked the observatory telescope with a blood sigil?", {
    limit: 3,
    now: 2000,
  });

  assert.equal(results.length, 1);
  assert.equal(results[0].sceneId, "scene-3");
  assert.match(results[0].text, /blood sigil/);
  assert.deepEqual(retrieveRelevantMemories(sessions, "Tell me about the desert spaceship", { now: 2000 }), []);
});

test("archived memory retrieval applies per-record text limits", () => {
  const sessions = [{ sceneMemories: [{ id: "long", summary: `signal ${"x".repeat(2000)}`, createdAt: 1 }] }];
  const [result] = retrieveRelevantMemories(sessions, "signal", { now: 2, maxChars: 300 });
  assert.equal(result.text.length, 300);
});

test("retrieval can surface relevant chronicle facts outside the recent prompt window", () => {
  const results = retrieveRelevantMemories([], "Who controls the west gate?", {
    now: 2000,
    items: [
      { id: "old-fact", kind: "chronicle_fact", title: "Chronicle fact", text: "The west gate is controlled by the Ash Circle.", createdAt: 1000 },
      { id: "other-fact", kind: "chronicle_fact", title: "Chronicle fact", text: "The harbor district has a closed market.", createdAt: 1100 },
    ],
  });
  assert.equal(results.length, 1);
  assert.equal(results[0].kind, "chronicle_fact");
  assert.equal(results[0].sceneId, "old-fact");
  assert.match(results[0].text, /Ash Circle/);
});
