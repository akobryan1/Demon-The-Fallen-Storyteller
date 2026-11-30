"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { applyNpcUpdate, rollbackNpcUpdate } = require("../npc-state.js");

function update(overrides = {}) {
  return {
    npc_id: "elena-marrow",
    npc_name: "Elena Marrow",
    update_type: "new_npc",
    title: "Elena Marrow, an archivist",
    description: "An archivist at the courthouse.",
    reason: "The character met her during the investigation.",
    change: null,
    value: null,
    stat_name: null,
    stat_value: null,
    base_profile_ref: null,
    ...overrides,
  };
}

test("NPC overlays preserve base references and separate private knowledge from discoveries", () => {
  const campaign = { npcOverlays: [], npcUpdateHistory: [] };
  applyNpcUpdate(campaign, update({ base_profile_ref: "knowledge/npcs/source_antagonists.md" }), "evt-new", 1);
  applyNpcUpdate(campaign, update({
    update_type: "npc_knowledge",
    title: "Elena learns the guard's shift",
    description: "Elena learns the guard's shift.",
    reason: "She saw the posted schedule.",
    value: "The guard changes shifts at midnight.",
  }), "evt-private", 2);
  applyNpcUpdate(campaign, update({
    update_type: "player_discovery",
    title: "The player finds the shift schedule",
    description: "The posted schedule reveals the guard's shift.",
    reason: "The character found the schedule.",
    value: "The guard changes shifts at midnight.",
  }), "evt-discovery", 3);

  const overlay = campaign.npcOverlays[0];
  assert.equal(overlay.base_profile_ref, "knowledge/npcs/source_antagonists.md");
  assert.deepEqual(overlay.npc_knowledge, ["The guard changes shifts at midnight."]);
  assert.deepEqual(overlay.player_discoveries, ["The guard changes shifts at midnight."]);
  assert.equal(campaign.npcUpdateHistory.length, 3);
  assert.equal(campaign.npcUpdateHistory[1].description, "Private NPC knowledge changed.");
});

test("NPC update rollback only restores the latest event for that NPC", () => {
  const campaign = { npcOverlays: [], npcUpdateHistory: [] };
  applyNpcUpdate(campaign, update(), "evt-new", 1);
  applyNpcUpdate(campaign, update({
    update_type: "attitude",
    title: "Elena distrusts the character",
    description: "Elena now treats the character with suspicion.",
    reason: "The character threatened her.",
    value: "Suspicious",
  }), "evt-attitude", 2);
  campaign.npcOverlays[0].combat_state = { health_marks: ["lethal"], faith_current: 1 };

  assert.equal(rollbackNpcUpdate(campaign, "evt-new", 3), false);
  assert.equal(rollbackNpcUpdate(campaign, "evt-attitude", 4), true);
  assert.equal(campaign.npcOverlays[0].current_attitude, null);
  assert.deepEqual(campaign.npcOverlays[0].combat_state, { health_marks: ["lethal"], faith_current: 1 });
  assert.equal(rollbackNpcUpdate(campaign, "evt-new", 5), true);
  assert.equal(campaign.npcOverlays.length, 0);
  assert.equal(campaign.npcUpdateHistory.find((event) => event.event_id === "evt-new").rolled_back_at, 5);
});
