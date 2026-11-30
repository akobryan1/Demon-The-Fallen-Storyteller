"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { makeCampaignBackup, restoreCampaignBackup } = require("../campaign-backup.js");

function sequentialIds() {
  let next = 0;
  return () => `imported-${++next}`;
}

test("campaign backup contains chronicle data but excludes unknown settings and secrets", () => {
  const campaign = {
    id: "campaign-old",
    name: "The Ashen Watch",
    openingScene: "Rain rattles the closed church doors. What do you do?",
    openingSituation: "The player arrives at a shuttered church.",
    type: "classic",
    seedId: "kingmaker",
    seedTitle: "Kingmaker",
    startMonth: "",
    campaignYear: 2027,
    devilNightYear: 2017,
    dateUnresolved: false,
    monthUnresolved: true,
    characterId: "character-old",
    apiKey: "must-not-export",
      sessions: [{
        id: "session-old", characterId: "character-old",
        messages: [{ id: "message-1", role: "player", text: "I enter." }],
        sceneSummary: "The guard fled the chapel.",
        sceneMemories: [{ id: "scene-1", title: "Scene 1", summary: "The guard fled the chapel.", sceneState: "Chapel", createdAt: 123 }],
        summary: "The investigation continues.",
        summaryManuallyEdited: true,
        lastRequest: { sessionId: "session-old", session: { id: "session-old" } },
        combat: { status: "ended", round: 2, end_reason: "disengagement", participants: [{ participant_id: "the-guard", willpower_current: 2 }] },
      }],
    campaignBible: { summary: "A city on edge.", activeStoryId: "story-1", storyHistory: [{ id: "story-1", title: "The Missing Ledger", status: "active" }], establishedFacts: [{ id: "fact-1", text: "The guard serves the cult.", sourceEventId: "event-1", sourceSessionId: "session-old" }], worldNotes: "South gate is watched.", worldState: [{ id: "night-court", kind: "faction", name: "Night Court", aim: "Protect territory", state: "Watching a club", location: "East district", visibility: "hidden", trigger: "A rival arrives", updatedAt: 124, sourceEventId: "event-1" }], persistentThreads: [] },
    experienceAwards: [{ id: "award-1", sessionId: "session-old", characterId: "character-old", storyId: "story-1", points: 7, reason: "Strong roleplay.", awardedAt: 125 }],
    eventLog: [{ id: "event-1", type: "player_action_submitted", sessionId: "session-old", details: { messageId: "message-1", sourceSessionId: "session-old" } }],
    npcOverlays: [{ npc_id: "the-guard", name: "The Guard", npc_knowledge: ["Works for the cult"] }],
    npcUpdateHistory: [],
  };
  const backup = makeCampaignBackup(campaign, [
    { id: "character-old", name: "Ariadne", sheet: { identity: { fallenName: "Ariadne" }, haven: { name: "The observatory" } } },
    { id: "unrelated", name: "Other character" },
  ], "2026-05-15T00:00:00.000Z");

  assert.equal(backup.format, "demon-fallen-storyteller-campaign");
  assert.equal(backup.characters.length, 1);
  assert.equal(backup.characters[0].name, "Ariadne");
  assert.equal(backup.characters[0].sheet.haven.name, "The observatory");
  assert.equal(Object.hasOwn(backup.campaign, "apiKey"), false);
  assert.equal(JSON.stringify(backup).includes("must-not-export"), false);
  assert.equal(backup.campaign.eventLog[0].details.messageId, "message-1");
  assert.equal(backup.campaign.campaignBible.establishedFacts[0].sourceEventId, "event-1");
  assert.equal(backup.campaign.campaignBible.worldState[0].visibility, "hidden");
  assert.equal(backup.campaign.sessions[0].lastRequest.sessionId, "session-old");
  assert.equal(backup.campaign.sessions[0].combat.participants[0].willpower_current, 2);
  assert.equal(backup.campaign.sessions[0].sceneMemories[0].summary, "The guard fled the chapel.");
  assert.equal(backup.campaign.sessions[0].summaryManuallyEdited, true);
  assert.equal(backup.campaign.seedId, "kingmaker");
  assert.equal(backup.campaign.openingScene, "Rain rattles the closed church doors. What do you do?");
  assert.equal(backup.campaign.campaignYear, 2027);
  assert.equal(backup.campaign.devilNightYear, 2017);
  assert.equal(backup.campaign.monthUnresolved, true);
  assert.equal(backup.campaign.experienceAwards[0].points, 7);
  assert.equal(backup.campaign.campaignBible.storyHistory[0].title, "The Missing Ledger");
});

test("restore imports a separate campaign and remaps its session and character references", () => {
  const backup = {
    format: "demon-fallen-storyteller-campaign",
    version: 1,
    exportedAt: "2026-05-15T00:00:00.000Z",
    campaign: {
      id: "campaign-old",
      name: "The Ashen Watch",
      characterId: "character-old",
      activeSessionId: "session-old",
      sessions: [{
        id: "session-old",
        characterId: "character-old",
        messages: [{ id: "message-1", role: "player", type: "action", text: "I enter." }],
        sceneMemories: [{ id: "scene-old", title: "Scene 1", summary: "A clue was found.", sceneState: "Chapel", createdAt: 123 }],
        lastRequest: { sessionId: "session-old", session: { id: "session-old" } },
        turnStatus: "awaiting_player_action",
        combat: { status: "active", round: 1, participants: [{ participant_id: "the-guard", health_marks: ["lethal"] }] },
      }],
      eventLog: [{ id: "event-1", type: "player_action_submitted", sessionId: "session-old", details: { sourceSessionId: "session-old" } }],
      campaignBible: { summary: "Summary", activeStoryId: "story-old", storyHistory: [{ id: "story-old", title: "The Missing Ledger", status: "active" }], establishedFacts: [{ id: "fact-1", text: "The guard serves the cult.", sourceSessionId: "session-old" }], worldNotes: "Notes", worldState: [{ id: "night-court", kind: "faction", name: "Night Court", aim: "Protect territory", state: "Watching a club", location: "East district", visibility: "rumored", trigger: "A rival arrives", updatedAt: 124, sourceEventId: "event-1" }], persistentThreads: [] },
      experienceAwards: [{ id: "award-old", sessionId: "session-old", characterId: "character-old", storyId: "story-old", points: 6, reason: "Learning.", awardedAt: 124 }],
      npcOverlays: [],
      npcUpdateHistory: [],
    },
    characters: [{ id: "character-old", name: "Ariadne", sheet: { identity: { fallenName: "Ariadne" }, haven: { name: "The observatory" } } }],
  };
  const restored = restoreCampaignBackup(backup, sequentialIds());
  const campaign = restored.campaign;
  assert.notEqual(campaign.id, "campaign-old");
  assert.notEqual(campaign.activeSessionId, "session-old");
  assert.equal(campaign.characterId, restored.characters[0].id);
  assert.equal(restored.characters[0].sheet.haven.name, "The observatory");
  assert.equal(campaign.sessions[0].characterId, restored.characters[0].id);
  assert.equal(campaign.sessions[0].id, campaign.activeSessionId);
  assert.equal(campaign.eventLog[0].sessionId, campaign.sessions[0].id);
  assert.equal(campaign.eventLog[0].details.sourceSessionId, campaign.sessions[0].id);
  assert.equal(campaign.campaignBible.establishedFacts[0].sourceSessionId, campaign.sessions[0].id);
  assert.equal(campaign.campaignBible.worldState[0].visibility, "rumored");
  assert.equal(campaign.sessions[0].lastRequest.session.id, campaign.sessions[0].id);
  assert.equal(campaign.sessions[0].combat.participants[0].health_marks[0], "lethal");
  assert.equal(campaign.experienceAwards[0].sessionId, campaign.sessions[0].id);
  assert.equal(campaign.experienceAwards[0].characterId, restored.characters[0].id);
  assert.equal(campaign.experienceAwards[0].storyId, "story-old");
  assert.notEqual(campaign.sessions[0].sceneMemories[0].id, "scene-old");
  assert.equal(campaign.sessions[0].sceneMemories[0].summary, "A clue was found.");
  assert.equal(campaign.eventLog.at(-1).type, "campaign_backup_imported");
});

test("rejects unsupported or incomplete backup bundles", () => {
  assert.throws(() => restoreCampaignBackup({ format: "unknown", version: 1 }, sequentialIds()), /not a supported/);
  assert.throws(() => restoreCampaignBackup({
    format: "demon-fallen-storyteller-campaign",
    version: 1,
    campaign: { name: "Missing records" },
  }, sequentialIds()), /missing campaign sessions or character records/);
});

test("restores legacy campaign bibles with an empty active world roster", () => {
  const bundle = {
    format: "demon-fallen-storyteller-campaign", version: 1,
    campaign: { name: "Legacy", sessions: [{ id: "session-old", messages: [] }], campaignBible: { summary: "Old notes." } },
    characters: [],
  };
  const restored = restoreCampaignBackup(bundle, sequentialIds());
  assert.deepEqual(restored.campaign.campaignBible.worldState, []);
});
