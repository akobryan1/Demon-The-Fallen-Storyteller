"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { emptyCombatState, validateCombatUpdate, applyCombatUpdate } = require("../combat-state.js");

function npc(overrides = {}) {
  return {
    participant_id: "guard-one",
    npc_id: null,
    name: "The guard",
    side: "opponent",
    persistence: "encounter",
    base_profile_ref: null,
    initiative_rating: 4,
    initiative_total: 12,
    traits: [{ name: "Dexterity", rating: 2 }, { name: "Firearms", rating: 2 }],
    health_marks: Array(7).fill("none"),
    faith_current: null,
    faith_max: null,
    willpower_current: 4,
    willpower_max: 4,
    ammunition: [{ weapon: "pistol", current: 6, max: 6 }],
    conditions: [],
    position: "Behind the security desk",
    status: "active",
    ...overrides,
  };
}

function update(action, overrides = {}) {
  return {
    action,
    reason: action === "none" ? "" : "The guard enters the fight.",
    objective: "Keep the archive secure.",
    round: action === "start" ? 1 : null,
    end_reason: null,
    outcome: null,
    settled: null,
    participants: action === "none" ? [] : [npc()],
    ...overrides,
  };
}

test("combat starts with a structured NPC roster and retains private resources", () => {
  const normalized = validateCombatUpdate(update("start"), emptyCombatState());
  const active = applyCombatUpdate(emptyCombatState(), normalized, { now: 100 });
  assert.equal(active.status, "active");
  assert.equal(active.round, 1);
  assert.equal(active.started_at, 100);
  assert.equal(active.participants[0].name, "The guard");
  assert.equal(active.participants[0].willpower_current, 4);
  assert.deepEqual(active.participants[0].ammunition, [{ weapon: "pistol", current: 6, max: 6 }]);
});

test("combat updates preserve participants and apply reported resource state", () => {
  const initial = applyCombatUpdate(emptyCombatState(), validateCombatUpdate(update("start"), emptyCombatState()), { now: 100 });
  const changedNpc = npc({ health_marks: ["bashing", "none", "none", "none", "none", "none", "none"], willpower_current: 3, ammunition: [{ weapon: "pistol", current: 5, max: 6 }] });
  const changed = validateCombatUpdate(update("update", { round: 2, participants: [changedNpc] }), initial);
  const active = applyCombatUpdate(initial, changed, { now: 200 });
  assert.equal(active.round, 2);
  assert.equal(active.participants[0].health_marks[0], "bashing");
  assert.equal(active.participants[0].willpower_current, 3);
  assert.equal(active.participants[0].ammunition[0].current, 5);
  assert.equal(active.started_at, 100);
});

test("source-book NPCs can persist their private combat resources through a source-backed overlay", () => {
  const source = { file: "knowledge/npcs/source_antagonists.md", content_type: "npc_index" };
  const participant = npc({
    participant_id: "the-guard",
    npc_id: "the-guard",
    name: "The Guard",
    persistence: "campaign",
    base_profile_ref: source.file,
  });
  const normalized = validateCombatUpdate(update("start", { participants: [participant] }), emptyCombatState(), {
    campaign: { npc_overlays: [] },
    retrievedSources: [source],
  });
  assert.equal(normalized.participants[0].persistence, "campaign");
  assert.throws(() => validateCombatUpdate(update("start", {
    participants: [{ ...participant, npc_id: "different-id" }],
  }), emptyCombatState(), {
    campaign: { npc_overlays: [] },
    retrievedSources: [source],
  }), /derived from the referenced character's name/);
});

test("combat can end for an allowed reason without erasing NPC state", () => {
  const initial = applyCombatUpdate(emptyCombatState(), validateCombatUpdate(update("start"), emptyCombatState()), { now: 100 });
  const endedUpdate = validateCombatUpdate(update("end", {
    participants: [],
    round: null,
    end_reason: "disengagement",
    outcome: "The guard escaped into the street; the conflict is unresolved.",
    settled: false,
  }), initial);
  const ended = applyCombatUpdate(initial, endedUpdate, { now: 300 });
  assert.equal(ended.status, "ended");
  assert.equal(ended.end_reason, "disengagement");
  assert.equal(ended.participants[0].name, "The guard");
  assert.equal(ended.participants[0].willpower_current, 4);
});

test("rejects invalid transitions, rounds, resources, and unknown participants", () => {
  const inactive = emptyCombatState();
  assert.throws(() => validateCombatUpdate(update("start", { round: 2 }), inactive), /round 1/);
  assert.throws(() => validateCombatUpdate(update("update"), inactive), /require an active encounter/);
  assert.throws(() => validateCombatUpdate(update("start", { participants: [npc({ faith_current: 5, faith_max: 3 })] }), inactive), /cannot exceed/);

  const active = applyCombatUpdate(inactive, validateCombatUpdate(update("start"), inactive));
  assert.throws(() => validateCombatUpdate(update("update", { round: 0, participants: [] }), active), /round/);
  assert.doesNotThrow(() => validateCombatUpdate(update("update", {
    participants: [npc({ participant_id: "backup-guard", name: "A backup guard", initiative_rating: null, initiative_total: null })],
  }), active), "a newly entering NPC can be added during an active encounter");
  assert.throws(() => validateCombatUpdate(update("update", {
    participants: [npc(), npc()],
  }), active), /duplicate participant IDs/);
  assert.throws(() => validateCombatUpdate(update("end", { end_reason: "timeout" }), active), /end reason/);
});
