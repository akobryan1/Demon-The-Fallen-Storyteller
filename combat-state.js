"use strict";

const COMBAT_ACTIONS = new Set(["none", "start", "update", "end"]);
const COMBAT_END_REASONS = new Set(["victory", "defeat", "disengagement", "interference"]);
const COMBAT_STATUS = new Set(["active", "incapacitated", "fled", "surrendered", "dead", "out_of_scene"]);
const DAMAGE_MARKS = new Set(["none", "bashing", "lethal", "aggravated"]);
const HEALTH_LEVELS = ["Bruised", "Hurt", "Injured", "Wounded", "Mauled", "Crippled", "Incapacitated"];

function text(value, maximum = 240) {
  return typeof value === "string" ? value.trim().slice(0, maximum) : "";
}

function normalizeId(value) {
  return text(value, 120).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);
}

function nullableInteger(value, label, minimum, maximum) {
  if (value == null) return null;
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new Error(`${label} must be an integer from ${minimum} to ${maximum}, or null when unknown.`);
  }
  return value;
}

function emptyCombatState() {
  return {
    status: "inactive",
    round: 0,
    player_initiative_total: null,
    objective: "",
    started_at: null,
    ended_at: null,
    end_reason: null,
    outcome: null,
    settled: null,
    reason: "",
    participants: [],
  };
}

function normalizeParticipant(raw, currentParticipants, retrievedSources = [], knownNpcOverlays = [], adding = false, proposedNpcIds = []) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Combat participant update must be an object.");
  const name = text(raw.name, 120);
  const participantId = text(raw.participant_id, 100).toLowerCase();
  if (!name || !participantId || !/^[a-z0-9][a-z0-9-]*$/.test(participantId)) {
    throw new Error("Combat participants need a name and a stable lowercase ID.");
  }
  const existing = currentParticipants.find((item) => item.participant_id === participantId);
  if (!adding && !existing) throw new Error("Combat updates cannot modify a participant who is not in the encounter.");

  const npcId = raw.npc_id == null ? (existing?.npc_id || null) : text(raw.npc_id, 100).toLowerCase();
  if (existing && npcId !== (existing.npc_id || null)) throw new Error("A combat participant's campaign NPC ID cannot change mid-encounter.");
  const baseProfileRef = raw.base_profile_ref == null ? (existing?.base_profile_ref || null) : text(raw.base_profile_ref, 240);
  const overlay = npcId ? knownNpcOverlays.find((item) => String(item.npc_id || "").toLowerCase() === npcId) : null;
  const sourceBackedProfile = !!baseProfileRef && retrievedSources.some((source) => source.file === baseProfileRef
    && String(source.content_type || "").includes("npc") && !String(source.content_type || "").includes("template"));
  if (npcId && !overlay && !existing?.npc_id && !sourceBackedProfile) {
    throw new Error("Persistent combat NPCs must match a campaign overlay or a retrieved source NPC profile.");
  }
  if (sourceBackedProfile && npcId && npcId !== normalizeId(name)) {
    throw new Error("Source-profile combat NPC IDs must be derived from the referenced character's name.");
  }
  if (baseProfileRef && !sourceBackedProfile
    && overlay?.base_profile_ref !== baseProfileRef && existing?.base_profile_ref !== baseProfileRef) {
    throw new Error("Combat NPC profile references must match a retrieved or established NPC profile.");
  }
  const persistence = raw.persistence == null ? (existing?.persistence || "encounter") : raw.persistence;
  if (!new Set(["encounter", "campaign"]).has(persistence)) throw new Error("Combat NPC persistence must be encounter or campaign.");
  if (existing && persistence !== existing.persistence) throw new Error("A combat participant's persistence scope cannot change mid-encounter.");
  if (persistence === "campaign" && !npcId) throw new Error("Campaign-persistent combatants need a stable campaign NPC ID.");
  if (persistence === "campaign" && !overlay && !existing?.npc_id && !sourceBackedProfile && !proposedNpcIds.includes(npcId)) {
    throw new Error("New campaign-persistent combatants must also have a validated new-NPC proposal.");
  }

  const update = {
    participant_id: participantId,
    npc_id: npcId,
    name,
    side: raw.side == null ? (existing?.side || "opponent") : raw.side,
    persistence,
    base_profile_ref: baseProfileRef,
    initiative_rating: raw.initiative_rating == null ? (existing?.initiative_rating ?? null) : nullableInteger(raw.initiative_rating, "NPC initiative rating", -10, 20),
    initiative_total: raw.initiative_total == null ? (existing?.initiative_total ?? null) : nullableInteger(raw.initiative_total, "NPC initiative total", -20, 30),
    traits: existing?.traits || [],
    health_marks: existing?.health_marks || HEALTH_LEVELS.map(() => "none"),
    faith_current: existing?.faith_current ?? null,
    faith_max: existing?.faith_max ?? null,
    willpower_current: existing?.willpower_current ?? null,
    willpower_max: existing?.willpower_max ?? null,
    ammunition: existing?.ammunition || [],
    conditions: existing?.conditions || [],
    position: existing?.position || "",
    status: existing?.status || "active",
  };

  if (raw.side != null && !new Set(["opponent", "ally", "neutral"]).has(raw.side)) throw new Error("Combat NPC side is invalid.");
  if (Array.isArray(raw.traits)) {
    if (raw.traits.length > 60) throw new Error("Combat NPC Trait list is too large.");
    const seenTraits = new Set();
    update.traits = raw.traits.map((trait) => {
      const traitName = text(trait?.name, 80);
      if (!traitName || !Number.isInteger(trait.rating) || trait.rating < 0 || trait.rating > 10) throw new Error("NPC Traits require a name and rating from 0 to 10.");
      if (seenTraits.has(traitName.toLowerCase())) throw new Error("NPC Trait names must be unique.");
      seenTraits.add(traitName.toLowerCase());
      return { name: traitName, rating: trait.rating };
    });
  }
  if (Array.isArray(raw.health_marks)) {
    if (raw.health_marks.length < 1 || raw.health_marks.length > 10 || raw.health_marks.some((mark) => !DAMAGE_MARKS.has(mark))) {
      throw new Error("NPC Health must contain 1 to 10 valid damage marks.");
    }
    update.health_marks = raw.health_marks.slice();
  }
  for (const resource of ["faith", "willpower"]) {
    for (const field of ["current", "max"]) {
      const key = `${resource}_${field}`;
      if (raw[key] != null) update[key] = nullableInteger(raw[key], `NPC ${resource} ${field}`, 0, 10);
    }
    if (update[`${resource}_current`] != null && update[`${resource}_max`] != null
      && update[`${resource}_current`] > update[`${resource}_max`]) {
      throw new Error(`NPC current ${resource} cannot exceed its maximum.`);
    }
  }
  if (Array.isArray(raw.ammunition)) {
    if (raw.ammunition.length > 12) throw new Error("NPC ammunition list is too large.");
    update.ammunition = raw.ammunition.map((weapon) => {
      const weaponName = text(weapon?.weapon, 80);
      if (!weaponName || !Number.isInteger(weapon.current) || weapon.current < 0 || weapon.current > 500
        || !Number.isInteger(weapon.max) || weapon.max < weapon.current || weapon.max > 500) {
        throw new Error("NPC ammunition requires a weapon and valid current/maximum counts.");
      }
      return { weapon: weaponName, current: weapon.current, max: weapon.max };
    });
  }
  if (Array.isArray(raw.conditions)) {
    if (raw.conditions.length > 20) throw new Error("NPC combat condition list is too large.");
    update.conditions = raw.conditions.map((item) => text(item, 240)).filter(Boolean);
  }
  if (raw.position != null) update.position = text(raw.position, 240);
  if (raw.status != null) {
    if (!COMBAT_STATUS.has(raw.status)) throw new Error("NPC combat status is invalid.");
    update.status = raw.status;
  }
  return update;
}

function validateCombatUpdate(raw, currentState, turn = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Combat update must be an object.");
  const action = raw.action;
  if (!COMBAT_ACTIONS.has(action)) throw new Error("Combat update action is invalid.");
  const state = currentState && typeof currentState === "object" ? currentState : emptyCombatState();
  const currentStatus = state.status || "inactive";
  const updates = Array.isArray(raw.participants) ? raw.participants : [];
  if (updates.length > 20) throw new Error("Combat update contains too many NPC participants.");
  const knownOverlays = Array.isArray(turn.campaign?.npc_overlays) ? turn.campaign.npc_overlays : [];
  const sources = Array.isArray(turn.retrievedSources) ? turn.retrievedSources : [];
  const adding = action === "start" || action === "update";
  const proposedNpcIds = Array.isArray(turn.proposedNpcIds) ? turn.proposedNpcIds : [];
  const participants = updates.map((item) => normalizeParticipant(item, state.participants || [], sources, knownOverlays, adding, proposedNpcIds));
  const participantIds = new Set();
  for (const participant of participants) {
    if (participantIds.has(participant.participant_id)) throw new Error("Combat update contains duplicate participant IDs.");
    participantIds.add(participant.participant_id);
  }
  if (action === "none") {
    if (participants.length) throw new Error("A no-op combat update cannot change participants.");
    return { action, reason: "", objective: null, round: null, end_reason: null, outcome: null, settled: null, participants: [] };
  }
  const reason = text(raw.reason, 1000);
  if (!reason) throw new Error("Combat state changes require a reason.");
  const objective = raw.objective == null ? null : text(raw.objective, 500);
  const round = raw.round == null ? null : nullableInteger(raw.round, "Combat round", 1, 999);
  const endReason = raw.end_reason == null ? null : raw.end_reason;
  const outcome = raw.outcome == null ? null : text(raw.outcome, 1000);
  const settled = raw.settled == null ? null : raw.settled;

  if (action === "start") {
    if (!["inactive", "ended"].includes(currentStatus)) throw new Error("Combat can only start when no encounter is active.");
    if (round !== 1 || !participants.some((participant) => participant.side === "opponent")) {
      throw new Error("Starting combat requires round 1 and at least one opposing NPC.");
    }
  } else if (!["active"].includes(currentStatus)) {
    throw new Error("Combat updates and endings require an active encounter.");
  }
  if (action === "update" && round != null && round < (state.round || 1)) throw new Error("Combat round cannot move backwards.");
  if (action === "update" && round != null && round > (state.round || 1) + 1) throw new Error("Combat round cannot advance by more than one round at a time.");
  if (action === "end" && !COMBAT_END_REASONS.has(endReason)) throw new Error("Ending combat requires a valid end reason.");
  if (action === "end" && typeof settled !== "boolean") throw new Error("Ending combat must record whether the conflict is settled.");
  if (action !== "end" && settled != null) throw new Error("Only an ending combat update may record whether the conflict is settled.");
  if (action !== "end" && endReason != null) throw new Error("Only an ending combat update may set an end reason.");
  if (action !== "end" && outcome != null) throw new Error("Only an ending combat update may set an outcome.");

  return { action, reason, objective, round, end_reason: endReason, outcome, settled, participants };
}

function applyCombatUpdate(currentState, update, options = {}) {
  const previous = currentState && typeof currentState === "object" ? currentState : emptyCombatState();
  if (!update || update.action === "none") return previous;
  const now = Number.isFinite(options.now) ? options.now : Date.now();
  const participants = update.action === "start" ? [] : (previous.participants || []).map((participant) => ({ ...participant }));
  for (const incoming of update.participants || []) {
    const index = participants.findIndex((participant) => participant.participant_id === incoming.participant_id);
    if (index < 0) participants.push({ ...incoming });
    else participants[index] = { ...participants[index], ...incoming };
  }
  return {
    status: update.action === "end" ? "ended" : "active",
    round: update.round ?? (update.action === "start" ? 1 : previous.round || 1),
    player_initiative_total: update.action === "start" ? null : (previous.player_initiative_total ?? null),
    objective: update.objective == null ? (update.action === "start" ? "" : previous.objective || "") : update.objective,
    started_at: update.action === "start" ? now : previous.started_at || now,
    ended_at: update.action === "end" ? now : null,
    end_reason: update.action === "end" ? update.end_reason : null,
    outcome: update.action === "end" ? update.outcome : null,
    settled: update.action === "end" ? update.settled : null,
    reason: update.reason,
    participants,
  };
}

const api = { COMBAT_END_REASONS, HEALTH_LEVELS, emptyCombatState, validateCombatUpdate, applyCombatUpdate };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.combatState = api;
