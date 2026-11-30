"use strict";

const NPC_UPDATE_TYPES = new Set([
  "new_npc",
  "development",
  "npc_knowledge",
  "player_discovery",
  "motivation",
  "attitude",
  "condition",
  "relationship",
  "stat_change",
]);

function normalizeNpcId(value, fallbackName = "") {
  const raw = typeof value === "string" && value.trim() ? value : fallbackName;
  const normalized = String(raw || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
  return normalized;
}

function clone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function validateNpcUpdate(raw, retrievedSources = [], options = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("NPC update must be an object.");
  const updateType = typeof raw.update_type === "string" ? raw.update_type : "";
  if (!NPC_UPDATE_TYPES.has(updateType)) throw new Error("NPC update has an unsupported update type.");
  const npcName = typeof raw.npc_name === "string" ? raw.npc_name.trim().slice(0, 120) : "";
  const npcId = normalizeNpcId(raw.npc_id, npcName);
  if (!npcName || !npcId) throw new Error("NPC updates require a name and a stable identifier.");
  const knownNpcIds = options.knownNpcIds instanceof Set ? options.knownNpcIds : new Set();
  const knownNpcNames = options.knownNpcNames instanceof Set ? options.knownNpcNames : new Set();
  const narrativeContext = String(options.narrativeContext || "").toLowerCase();
  const knownByContext = knownNpcIds.has(npcId)
    || knownNpcNames.has(normalizeNpcId(npcName))
    || narrativeContext.includes(npcName.toLowerCase())
    || retrievedSources.some((source) => String(source?.text || "").toLowerCase().includes(npcName.toLowerCase()));

  const description = typeof raw.description === "string" ? raw.description.trim().slice(0, 1600) : "";
  const reason = typeof raw.reason === "string" ? raw.reason.trim().slice(0, 1000) : "";
  const change = raw.change == null ? "" : String(raw.change).trim().slice(0, 1200);
  const explicitValue = typeof raw.value === "string" ? raw.value.trim() : "";
  const valueRequired = ["development", "npc_knowledge", "player_discovery", "motivation", "attitude", "condition", "relationship"].includes(updateType);
  const value = (explicitValue || change || (valueRequired ? description : "")).slice(0, 1200);
  if (!reason) throw new Error("NPC updates require a reason.");
  if (updateType === "new_npc" && !description) throw new Error("A new NPC needs an initial profile description.");
  if (["development", "npc_knowledge", "player_discovery", "motivation", "attitude", "condition", "relationship"].includes(updateType) && !value) {
    throw new Error(`NPC ${updateType.replaceAll("_", " ")} updates require a value.`);
  }

  const statName = raw.stat_name == null ? "" : String(raw.stat_name).trim().slice(0, 80);
  const statValue = raw.stat_value;
  if (updateType === "stat_change" && (!statName || !Number.isInteger(statValue) || statValue < 0 || statValue > 10)) {
    throw new Error("NPC stat changes require a Trait name and an integer rating from 0 to 10.");
  }
  if (updateType !== "stat_change" && (statName || statValue != null)) throw new Error("Only a stat-change proposal may set a stat name or value.");

  const baseProfileRef = raw.base_profile_ref == null ? null : String(raw.base_profile_ref).trim().slice(0, 240);
  if (baseProfileRef && (!baseProfileRef.startsWith("knowledge/npcs/")
    || !retrievedSources.some((source) => source.file === baseProfileRef && String(source.content_type || "").includes("npc")))) {
    throw new Error("NPC base-profile references must match a retrieved NPC source profile.");
  }
  if (updateType !== "new_npc" && !knownByContext && !baseProfileRef) {
    throw new Error("NPC updates must target an existing campaign NPC, a named NPC in the current context, or a retrieved source profile. Use new_npc for a new character.");
  }

  return {
    npc_id: npcId,
    npc_name: npcName,
    update_type: updateType,
    title: typeof raw.title === "string" && raw.title.trim() ? raw.title.trim().slice(0, 200) : `${npcName} — ${updateType.replaceAll("_", " ")}`,
    description,
    reason,
    change: change || null,
    value: value || null,
    stat_name: statName || null,
    stat_value: updateType === "stat_change" ? statValue : null,
    base_profile_ref: baseProfileRef,
  };
}

function ensureNpcCollections(campaign) {
  if (!Array.isArray(campaign.npcOverlays)) campaign.npcOverlays = [];
  if (!Array.isArray(campaign.npcUpdateHistory)) campaign.npcUpdateHistory = [];
}

function applyNpcUpdate(campaign, update, eventId, reviewedAt = Date.now()) {
  ensureNpcCollections(campaign);
  const npcId = normalizeNpcId(update.npc_id, update.npc_name);
  let index = campaign.npcOverlays.findIndex((overlay) => overlay.npc_id === npcId);
  const beforeSnapshot = index >= 0 ? clone(campaign.npcOverlays[index]) : null;
  const overlay = beforeSnapshot ? clone(beforeSnapshot) : {
    npc_id: npcId,
    name: update.npc_name,
    is_campaign_created: update.update_type === "new_npc",
    base_profile_ref: update.base_profile_ref || null,
    public_description: update.update_type === "new_npc" ? update.description : "",
    current_motivation: null,
    current_attitude: null,
    npc_knowledge: [],
    player_discoveries: [],
    conditions: [],
    relationships: [],
    developments: [],
    stat_overrides: {},
    created_at: reviewedAt,
    updated_at: reviewedAt,
  };
  if (update.update_type === "new_npc") {
    overlay.is_campaign_created = true;
    if (update.description) overlay.public_description = update.description;
  }
  if (!overlay.base_profile_ref && update.base_profile_ref) overlay.base_profile_ref = update.base_profile_ref;
  if (update.update_type === "development") overlay.developments.push(update.value);
  else if (update.update_type === "npc_knowledge") overlay.npc_knowledge.push(update.value);
  else if (update.update_type === "player_discovery") overlay.player_discoveries.push(update.value);
  else if (update.update_type === "motivation") overlay.current_motivation = update.value;
  else if (update.update_type === "attitude") overlay.current_attitude = update.value;
  else if (update.update_type === "condition") overlay.conditions.push(update.value);
  else if (update.update_type === "relationship") overlay.relationships.push(update.value);
  else if (update.update_type === "stat_change") overlay.stat_overrides[update.stat_name] = update.stat_value;
  overlay.updated_at = reviewedAt;
  if (index < 0) {
    campaign.npcOverlays.push(overlay);
    index = campaign.npcOverlays.length - 1;
  } else {
    campaign.npcOverlays[index] = overlay;
  }
  const event = {
    event_id: eventId,
    npc_id: npcId,
    npc_name: overlay.name,
    update_type: update.update_type,
    title: update.update_type === "npc_knowledge" ? "Private Storyteller knowledge"
      : update.update_type === "stat_change" ? "Private NPC mechanical update" : update.title,
    description: update.update_type === "npc_knowledge" ? "Private NPC knowledge changed."
      : update.update_type === "stat_change" ? "A private NPC Trait rating changed." : update.description,
    reason: ["npc_knowledge", "stat_change"].includes(update.update_type) ? "Private Storyteller update." : update.reason,
    accepted_at: reviewedAt,
    rolled_back_at: null,
    before_snapshot: beforeSnapshot,
    after_snapshot: clone(overlay),
  };
  campaign.npcUpdateHistory.push(event);
  return { overlay, event };
}

function rollbackNpcUpdate(campaign, eventId, rolledBackAt = Date.now()) {
  ensureNpcCollections(campaign);
  const eventIndex = campaign.npcUpdateHistory.findIndex((item) => item.event_id === eventId && !item.rolled_back_at);
  if (eventIndex < 0) return false;
  const event = campaign.npcUpdateHistory[eventIndex];
  const newerActive = campaign.npcUpdateHistory.slice(eventIndex + 1).some((item) => item.npc_id === event.npc_id && !item.rolled_back_at);
  if (newerActive) return false;
  const overlayIndex = campaign.npcOverlays.findIndex((overlay) => overlay.npc_id === event.npc_id);
  const currentCombatState = overlayIndex >= 0 && campaign.npcOverlays[overlayIndex].combat_state
    ? clone(campaign.npcOverlays[overlayIndex].combat_state)
    : null;
  if (event.before_snapshot == null) {
    if (overlayIndex >= 0) campaign.npcOverlays.splice(overlayIndex, 1);
  } else if (overlayIndex >= 0) {
    campaign.npcOverlays[overlayIndex] = clone(event.before_snapshot);
    if (currentCombatState) campaign.npcOverlays[overlayIndex].combat_state = currentCombatState;
  } else {
    const restored = clone(event.before_snapshot);
    if (currentCombatState) restored.combat_state = currentCombatState;
    campaign.npcOverlays.push(restored);
  }
  event.rolled_back_at = rolledBackAt;
  return true;
}

const npcStateApi = { NPC_UPDATE_TYPES, normalizeNpcId, validateNpcUpdate, applyNpcUpdate, rollbackNpcUpdate, ensureNpcCollections };

if (typeof module !== "undefined" && module.exports) module.exports = npcStateApi;
if (typeof window !== "undefined") window.npcState = npcStateApi;
