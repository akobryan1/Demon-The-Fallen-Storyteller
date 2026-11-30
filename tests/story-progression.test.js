"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  ensureCampaignStoryTracking,
  applyStoryUpdate,
  awardChapterExperience,
} = require("../story-progression.js");

function sequentialIds() {
  let next = 0;
  return () => `generated-${++next}`;
}

test("legacy active story summaries migrate as active without closing or awarding anything", () => {
  const campaign = { campaignBible: { activeStorySummary: "The characters are looking for a stolen relic." } };
  const story = ensureCampaignStoryTracking(campaign, sequentialIds(), 100);
  assert.equal(story.status, "active");
  assert.equal(story.legacy, true);
  assert.equal(campaign.campaignBible.activeStoryId, story.id);
  assert.deepEqual(campaign.experienceAwards, []);
});

test("story arcs can start, update, and conclude while preserving their record", () => {
  const ids = sequentialIds();
  const campaign = { campaignBible: { activeStorySummary: "", storyHistory: [] } };
  const started = applyStoryUpdate(campaign, {
    action: "start", story_id: null, title: "The Missing Ledger", summary: "Find the stolen court ledger.", outcome: null, reason: "A new central conflict emerged.",
  }, ids, 100);
  assert.equal(campaign.campaignBible.activeStoryId, started.story.id);
  applyStoryUpdate(campaign, {
    action: "update", story_id: started.story.id, title: null, summary: "The ledger was found; the court is divided.", outcome: null, reason: "The arc's status materially changed.",
  }, ids, 200);
  const concluded = applyStoryUpdate(campaign, {
    action: "conclude", story_id: started.story.id, title: null, summary: "The ledger is returned and a rival minister is exposed.", outcome: "The court survives, but its alliance breaks.", reason: "The central conflict has a decisive outcome.",
  }, ids, 300);
  assert.equal(concluded.story.status, "concluded");
  assert.equal(campaign.campaignBible.activeStoryId, null);
  assert.equal(campaign.campaignBible.activeStorySummary, "");
  assert.equal(campaign.campaignBible.storyHistory.length, 1);
});

test("chapter XP preserves existing totals, links its story, and cannot be awarded twice", () => {
  const ids = sequentialIds();
  const campaign = { campaignBible: { activeStorySummary: "The cult's influence is spreading." } };
  const story = ensureCampaignStoryTracking(campaign, ids, 100);
  const character = { id: "character-1", sheet: { experience: 14 } };
  const session = { id: "session-1", storyId: story.id };
  const record = awardChapterExperience(campaign, character, session, { points: 9, reason: "Excellent roleplay and a bold success." }, ids, 200);
  assert.equal(character.sheet.experience, 23);
  assert.equal(record.storyId, story.id);
  assert.equal(campaign.experienceAwards.length, 1);
  assert.throws(() => awardChapterExperience(campaign, character, session, { points: 5, reason: "Second attempt." }, ids), /already received/);
  assert.equal(character.sheet.experience, 23);
});
