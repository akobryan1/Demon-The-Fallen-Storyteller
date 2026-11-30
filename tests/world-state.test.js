"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  MAX_ACTIVE_WORLD_RECORDS,
  ensureWorldState,
  validateWorldUpdates,
  applyWorldUpdates,
} = require("../world-state.js");

function entry(overrides = {}) {
  return {
    id: "night-court",
    kind: "faction",
    name: "Night Court",
    aim: "Protect its feeding territory.",
    state: "Watching the club district.",
    location: "East district",
    visibility: "hidden",
    trigger: "A rival violates its territory.",
    ...overrides,
  };
}

test("campaign world state migrates to a bounded empty roster", () => {
  const campaign = { campaignBible: { summary: "Existing campaign." } };
  assert.deepEqual(ensureWorldState(campaign), []);
  assert.deepEqual(campaign.campaignBible.worldState, []);
  assert.equal(MAX_ACTIVE_WORLD_RECORDS, 6);
});

test("world updates are ignored when a turn is pending or only OOC bookkeeping", () => {
  const updates = [{ action: "upsert", ...entry(), reason: "A player exposed the feeding site." }];
  assert.deepEqual(validateWorldUpdates(updates, [], { allowed: false }), []);
});

test("world-state updates need a cause and cannot exceed the active roster", () => {
  assert.throws(() => validateWorldUpdates([{ action: "upsert", ...entry(), reason: "" }], []), /in-fiction cause/);
  const roster = Array.from({ length: MAX_ACTIVE_WORLD_RECORDS }, (_, index) => entry({ id: `record-${index}`, name: `Record ${index}` }));
  assert.throws(() => validateWorldUpdates([{ action: "upsert", ...entry({ id: "new-record" }), reason: "An established lead reached this faction." }], roster), /limited to 6/);
});

test("world-state snapshots upsert compactly and retire by stable ID", () => {
  const campaign = { campaignBible: { worldState: [] } };
  const events = [];
  const recordEvent = (type, details) => {
    const event = { id: `event-${events.length + 1}`, type, details };
    events.push(event);
    return event;
  };
  const first = validateWorldUpdates([{ action: "upsert", ...entry(), reason: "The character searched the club after hearing a rumor." }], []);
  applyWorldUpdates(campaign, first, recordEvent, 100);
  assert.equal(campaign.campaignBible.worldState.length, 1);
  assert.equal(campaign.campaignBible.worldState[0].sourceEventId, "event-1");

  const update = validateWorldUpdates([{ action: "upsert", ...entry({ state: "Moving a witness to a safe house." }), reason: "The player warned the court's contact." }], campaign.campaignBible.worldState);
  applyWorldUpdates(campaign, update, recordEvent, 200);
  assert.equal(campaign.campaignBible.worldState.length, 1);
  assert.equal(campaign.campaignBible.worldState[0].state, "Moving a witness to a safe house.");
  assert.equal(campaign.campaignBible.worldState[0].updatedAt, 200);

  const retire = validateWorldUpdates([{ action: "retire", id: "night-court", reason: "The court abandoned the district." }], campaign.campaignBible.worldState);
  applyWorldUpdates(campaign, retire, recordEvent, 300);
  assert.deepEqual(campaign.campaignBible.worldState, []);
  assert.equal(events.at(-1).type, "world_state_retired");
});

test("world-state visibility is explicit and private event data is not a player discovery", () => {
  const updates = validateWorldUpdates([{ action: "upsert", ...entry({ visibility: "rumored" }), reason: "A witness reported strange activity." }], []);
  assert.equal(updates[0].visibility, "rumored");
  assert.equal(Object.hasOwn(updates[0], "player_discovery"), false);
});
