"use strict";

const FORMAT = "demon-fallen-storyteller-campaign";
const VERSION = 1;

const CAMPAIGN_FIELDS = [
  "id", "characterId", "createdAt", "type", "name", "setting", "premise", "openingScene", "openingSituation", "openingSceneSources", "tone", "startMonth", "campaignYear", "devilNightYear", "dateUnresolved", "monthUnresolved", "seedId", "seedTitle", "houseRules", "edition", "errata",
  "sessions", "activeSessionId", "acceptedUpdates", "reviewLog", "npcOverlays", "npcUpdateHistory", "campaignBible", "eventLog", "experienceAwards",
];
const CHARACTER_FIELDS = [
  "id", "name", "hostName", "celestialName", "house", "age", "description", "celestialDescription", "fallenBackstory", "hostBackstory", "backstory", "sheet", "createdAt",
];
const SESSION_FIELDS = [
  "id", "name", "characterId", "storyId", "createdAt", "messages", "turnStatus", "stateVersion", "pendingRoll", "pendingUpdates", "sceneState", "sceneSummary", "sceneMemories", "summary", "summaryManuallyEdited",
  "establishedFacts", "unresolvedThreads", "lastRequest", "error", "combat", "chapterAward",
];

function pick(source, fields) {
  const result = {};
  for (const field of fields) {
    if (source[field] !== undefined) result[field] = source[field];
  }
  return JSON.parse(JSON.stringify(result));
}

function makeCampaignBackup(campaign, characters, exportedAt = new Date().toISOString()) {
  if (!campaign || typeof campaign !== "object" || typeof campaign.name !== "string" || !campaign.name.trim()) {
    throw new Error("A named campaign is required for export.");
  }
  const selectedSessions = Array.isArray(campaign.sessions) ? campaign.sessions : [];
  const referencedCharacterIds = new Set([
    campaign.characterId,
    ...selectedSessions.map((session) => session?.characterId),
  ].filter(Boolean));
  const sourceCharacters = Array.isArray(characters) ? characters : [];
  const selectedCharacters = sourceCharacters.filter((character) => referencedCharacterIds.has(character?.id));
  return {
    format: FORMAT,
    version: VERSION,
    exportedAt,
    campaign: {
      ...pick(campaign, CAMPAIGN_FIELDS),
      sessions: selectedSessions.map((session) => pick(session || {}, SESSION_FIELDS)),
    },
    characters: selectedCharacters.map((character) => pick(character, CHARACTER_FIELDS)),
  };
}

function remapReferences(value, sessionIds, characterIds, parentKey = "") {
  if (Array.isArray(value)) return value.map((item) => remapReferences(item, sessionIds, characterIds, parentKey));
  if (!value || typeof value !== "object") {
    if (["sessionId", "sourceSessionId"].includes(parentKey) && sessionIds.has(value)) return sessionIds.get(value);
    if (parentKey === "characterId" && characterIds.has(value)) return characterIds.get(value);
    if (parentKey === "id" && sessionIds.has(value)) return sessionIds.get(value);
    return value;
  }
  const result = {};
  for (const [key, item] of Object.entries(value)) {
    result[key] = remapReferences(item, sessionIds, characterIds, key === "id" ? parentKey : key);
  }
  return result;
}

function restoreCampaignBackup(bundle, makeId) {
  if (!bundle || typeof bundle !== "object" || bundle.format !== FORMAT || bundle.version !== VERSION) {
    throw new Error("This file is not a supported Storyteller campaign backup.");
  }
  const sourceCampaign = bundle.campaign;
  if (!sourceCampaign || typeof sourceCampaign !== "object" || typeof sourceCampaign.name !== "string" || !sourceCampaign.name.trim()) {
    throw new Error("The backup does not contain a valid named campaign.");
  }
  if (!Array.isArray(bundle.characters) || !Array.isArray(sourceCampaign.sessions)) {
    throw new Error("The backup is missing campaign sessions or character records.");
  }
  if (bundle.characters.some((character) => !character || typeof character.id !== "string" || typeof character.name !== "string")) {
    throw new Error("The backup contains an invalid character record.");
  }
  if (sourceCampaign.sessions.some((session) => !session || typeof session.id !== "string" || !Array.isArray(session.messages))) {
    throw new Error("The backup contains an invalid session record.");
  }

  const campaign = pick(sourceCampaign, CAMPAIGN_FIELDS);
  const characters = bundle.characters.map((character) => pick(character, CHARACTER_FIELDS));
  const characterIds = new Map(characters.map((character) => [character.id, makeId()]));
  characters.forEach((character) => { character.id = characterIds.get(character.id); });
  const sessionIds = new Map(campaign.sessions.map((session) => [session.id, makeId()]));
  campaign.sessions.forEach((session) => {
    const priorId = session.id;
    session.id = sessionIds.get(priorId);
    session.characterId = characterIds.get(session.characterId) || null;
    if (session.lastRequest?.session?.id) session.lastRequest.session.id = session.id;
    if (session.lastRequest?.sessionId === priorId) session.lastRequest.sessionId = session.id;
    session.messages = Array.isArray(session.messages) ? session.messages : [];
    session.pendingUpdates = Array.isArray(session.pendingUpdates) ? session.pendingUpdates : [];
    session.sceneMemories = Array.isArray(session.sceneMemories) ? session.sceneMemories : [];
    session.sceneMemories.forEach((memory) => { if (memory && typeof memory === "object") memory.id = makeId(); });
    session.sceneSummary = typeof session.sceneSummary === "string" ? session.sceneSummary : "";
    session.summaryManuallyEdited = typeof session.summaryManuallyEdited === "boolean"
      ? session.summaryManuallyEdited
      : !!session.summary;
  });
  campaign.id = makeId();
  campaign.characterId = characterIds.get(campaign.characterId) || null;
  campaign.activeSessionId = sessionIds.get(campaign.activeSessionId) || campaign.sessions[0]?.id || null;
  campaign.eventLog = Array.isArray(campaign.eventLog)
    ? remapReferences(campaign.eventLog, sessionIds, characterIds)
    : [];
  campaign.experienceAwards = Array.isArray(campaign.experienceAwards)
    ? remapReferences(campaign.experienceAwards, sessionIds, characterIds)
    : [];
  campaign.campaignBible = campaign.campaignBible || { summary: "", establishedFacts: [], worldNotes: "", worldState: [], persistentThreads: [] };
  campaign.campaignBible.worldState = Array.isArray(campaign.campaignBible.worldState) ? campaign.campaignBible.worldState : [];
  campaign.campaignBible = remapReferences(campaign.campaignBible, sessionIds, characterIds);
  campaign.npcOverlays = Array.isArray(campaign.npcOverlays) ? campaign.npcOverlays : [];
  campaign.npcUpdateHistory = Array.isArray(campaign.npcUpdateHistory) ? campaign.npcUpdateHistory : [];
  campaign.npcUpdateHistory = remapReferences(campaign.npcUpdateHistory, sessionIds, characterIds);
  campaign.acceptedUpdates = Array.isArray(campaign.acceptedUpdates) ? remapReferences(campaign.acceptedUpdates, sessionIds, characterIds) : [];
  campaign.reviewLog = Array.isArray(campaign.reviewLog) ? remapReferences(campaign.reviewLog, sessionIds, characterIds) : [];
  campaign.eventLog.push({
    id: makeId(),
    occurredAt: Date.now(),
    type: "campaign_backup_imported",
    sessionId: campaign.activeSessionId,
    turnId: null,
    details: { sourceCampaignName: sourceCampaign.name, exportedAt: bundle.exportedAt || null },
  });
  return { campaign, characters };
}

const campaignBackupApi = { FORMAT, VERSION, makeCampaignBackup, restoreCampaignBackup };
if (typeof module !== "undefined" && module.exports) module.exports = campaignBackupApi;
if (typeof window !== "undefined") window.campaignBackup = campaignBackupApi;
