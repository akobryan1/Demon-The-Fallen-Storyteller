"use strict";

const BASE_CHAPTER_EXPERIENCE = 5;
const MAX_CHAPTER_EXPERIENCE = 9;

function ensureCampaignStoryTracking(campaign, makeId, now = Date.now()) {
  if (!campaign || typeof campaign !== "object") return null;
  campaign.campaignBible ||= { summary: "", activeStorySummary: "", establishedFacts: [], worldNotes: "", persistentThreads: [] };
  const bible = campaign.campaignBible;
  if (!Array.isArray(bible.storyHistory)) bible.storyHistory = [];
  if (!Array.isArray(campaign.experienceAwards)) campaign.experienceAwards = [];
  if (typeof bible.activeStoryId !== "string") bible.activeStoryId = null;

  let activeStory = bible.storyHistory.find((story) => story?.id === bible.activeStoryId && story.status === "active") || null;
  if (!activeStory) {
    activeStory = [...bible.storyHistory].reverse().find((story) => story?.status === "active") || null;
    bible.activeStoryId = activeStory?.id || null;
  }

  // Legacy arc summaries become an active story, never a retrospectively concluded one.
  const legacySummary = String(bible.activeStorySummary || "").trim();
  if (!activeStory && legacySummary && typeof makeId === "function") {
    activeStory = {
      id: makeId(),
      title: "Ongoing story",
      summary: legacySummary.slice(0, 2000),
      status: "active",
      startedAt: now,
      legacy: true,
    };
    bible.storyHistory.push(activeStory);
    bible.activeStoryId = activeStory.id;
  } else if (activeStory && legacySummary && !activeStory.summary) {
    activeStory.summary = legacySummary.slice(0, 2000);
  }
  return activeStory;
}

function validateStoryUpdate(update, activeStoryId = null) {
  if (update == null) return null;
  if (!update || typeof update !== "object" || Array.isArray(update)) throw new Error("The Storyteller returned an invalid story update.");
  const action = update.action;
  if (!["start", "update", "conclude"].includes(action)) throw new Error("The Storyteller returned an unsupported story action.");
  const storyId = update.story_id == null ? null : String(update.story_id).trim();
  const title = update.title == null ? null : String(update.title).trim().slice(0, 120);
  const summary = update.summary == null ? null : String(update.summary).trim().slice(0, 2000);
  const outcome = update.outcome == null ? null : String(update.outcome).trim().slice(0, 1000);
  const reason = String(update.reason || "").trim().slice(0, 500);

  if (action === "start") {
    if (activeStoryId) throw new Error("A new story cannot start while another story is active.");
    if (storyId || !title || !summary || !reason) throw new Error("Starting a story requires a title, summary, and reason, with no existing story ID.");
  } else {
    if (!activeStoryId || storyId !== activeStoryId || !reason) throw new Error("The story update does not match the active story.");
    if (action === "update" && !title && !summary) throw new Error("A story update must change its title or summary.");
    if (action === "conclude" && (!summary || !outcome)) throw new Error("Concluding a story requires its final summary and outcome.");
  }
  return { action, story_id: storyId, title, summary, outcome, reason };
}

function applyStoryUpdate(campaign, update, makeId, now = Date.now()) {
  const activeStory = ensureCampaignStoryTracking(campaign, makeId, now);
  const normalized = validateStoryUpdate(update, activeStory?.id || null);
  if (!normalized) return null;
  const bible = campaign.campaignBible;
  if (normalized.action === "start") {
    const story = {
      id: makeId(), title: normalized.title, summary: normalized.summary,
      status: "active", startedAt: now, updatedAt: now,
    };
    bible.storyHistory.push(story);
    bible.activeStoryId = story.id;
    bible.activeStorySummary = story.summary;
    return { action: "started", story, reason: normalized.reason };
  }

  const story = activeStory;
  if (normalized.title) story.title = normalized.title;
  if (normalized.summary) story.summary = normalized.summary;
  story.updatedAt = now;
  if (normalized.action === "conclude") {
    story.status = "concluded";
    story.outcome = normalized.outcome;
    story.concludedAt = now;
    story.conclusionReason = normalized.reason;
    bible.activeStoryId = null;
    bible.activeStorySummary = "";
    return { action: "concluded", story, reason: normalized.reason };
  }
  bible.activeStorySummary = story.summary;
  return { action: "updated", story, reason: normalized.reason };
}

function validateExperienceAward(award) {
  if (!award || typeof award !== "object" || Array.isArray(award)
    || !Number.isInteger(award.points) || award.points < BASE_CHAPTER_EXPERIENCE || award.points > MAX_CHAPTER_EXPERIENCE) {
    throw new Error(`Chapter awards must be ${BASE_CHAPTER_EXPERIENCE}–${MAX_CHAPTER_EXPERIENCE} XP.`);
  }
  const reason = String(award.reason || "").trim().slice(0, 1000);
  if (!reason) throw new Error("The Storyteller must explain the chapter XP award.");
  return { points: award.points, reason };
}

function awardChapterExperience(campaign, character, session, award, makeId, now = Date.now()) {
  if (!campaign || !character || !session) throw new Error("Campaign, character, and session are required to award chapter XP.");
  campaign.experienceAwards ||= [];
  session.experienceAwards ||= [];
  if (session.chapterAward || campaign.experienceAwards.some((entry) => entry.sessionId === session.id)) {
    throw new Error("This chapter has already received an XP award.");
  }
  const normalized = validateExperienceAward(award);
  character.sheet ||= {};
  character.sheet.experience = Math.max(0, Number(character.sheet.experience) || 0) + normalized.points;
  const activeStory = campaign.campaignBible?.storyHistory?.find((story) => story.id === session.storyId)
    || campaign.campaignBible?.storyHistory?.find((story) => story.id === campaign.campaignBible.activeStoryId)
    || [...(campaign.campaignBible?.storyHistory || [])].reverse().find((story) => story.status === "concluded");
  const record = {
    id: makeId(), sessionId: session.id, characterId: character.id,
    storyId: activeStory?.id || null, points: normalized.points, reason: normalized.reason, awardedAt: now,
  };
  campaign.experienceAwards.push(record);
  session.chapterAward = { ...record };
  return record;
}

const storyProgressionApi = {
  BASE_CHAPTER_EXPERIENCE,
  MAX_CHAPTER_EXPERIENCE,
  ensureCampaignStoryTracking,
  validateStoryUpdate,
  applyStoryUpdate,
  validateExperienceAward,
  awardChapterExperience,
};

if (typeof module !== "undefined" && module.exports) module.exports = storyProgressionApi;
if (typeof window !== "undefined") window.storyProgression = storyProgressionApi;
