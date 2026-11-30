"use strict";

const MAX_ACTIVE_WORLD_RECORDS = 6;
const MAX_WORLD_UPDATES_PER_TURN = 3;
const WORLD_KINDS = new Set(["npc", "faction", "pressure"]);
const WORLD_VISIBILITIES = new Set(["hidden", "rumored", "known"]);
const WORLD_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{0,63}$/;

function shortText(value, maxLength, fallback = "") {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, maxLength);
}

function normalizeWorldId(value, name = "") {
  const supplied = shortText(value, 64).toLowerCase();
  if (WORLD_ID_PATTERN.test(supplied)) return supplied;
  const slug = shortText(name, 120).toLowerCase()
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 56);
  return slug || "world-track";
}

function normalizeWorldRecord(record) {
  if (!record || typeof record !== "object" || Array.isArray(record)) return null;
  const id = normalizeWorldId(record.id, record.name);
  const name = shortText(record.name, 100);
  const kind = WORLD_KINDS.has(record.kind) ? record.kind : null;
  if (!name || !kind) return null;
  return {
    id,
    kind,
    name,
    aim: shortText(record.aim, 180),
    state: shortText(record.state, 180),
    location: shortText(record.location, 120),
    visibility: WORLD_VISIBILITIES.has(record.visibility) ? record.visibility : "hidden",
    trigger: shortText(record.trigger, 140),
    updatedAt: Number.isFinite(record.updatedAt) ? record.updatedAt : null,
    sourceEventId: shortText(record.sourceEventId, 100) || null,
  };
}

function ensureWorldState(campaign) {
  if (!campaign || typeof campaign !== "object") return [];
  campaign.campaignBible ||= { summary: "", activeStorySummary: "", establishedFacts: [], worldNotes: "", persistentThreads: [] };
  const bible = campaign.campaignBible;
  if (!Array.isArray(bible.worldState)) bible.worldState = [];
  const seenIds = new Set();
  bible.worldState = bible.worldState.map(normalizeWorldRecord).filter((record) => {
    if (!record || seenIds.has(record.id)) return false;
    seenIds.add(record.id);
    return true;
  }).slice(-MAX_ACTIVE_WORLD_RECORDS);
  return bible.worldState;
}

function uniqueWorldId(id, name, records) {
  const base = normalizeWorldId(id, name);
  if (!records.some((record) => record.id === base)) return base;
  let suffix = 2;
  while (records.some((record) => record.id === `${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`.slice(0, 64);
}

function validateWorldUpdates(updates, currentWorldState = [], options = {}) {
  if (options.allowed === false || !Array.isArray(updates)) return [];
  if (updates.length > MAX_WORLD_UPDATES_PER_TURN) throw new Error(`At most ${MAX_WORLD_UPDATES_PER_TURN} world-state updates are allowed per turn.`);

  const active = (Array.isArray(currentWorldState) ? currentWorldState : [])
    .map(normalizeWorldRecord).filter(Boolean).slice(-MAX_ACTIVE_WORLD_RECORDS);
  const normalized = [];

  for (const raw of updates) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("A world-state update must be an object.");
    const action = raw.action;
    const reason = shortText(raw.reason, 240);
    if (!reason) throw new Error("A world-state update requires an in-fiction cause.");

    if (action === "retire") {
      const id = normalizeWorldId(raw.id);
      const existingIndex = active.findIndex((record) => record.id === id);
      if (existingIndex < 0) throw new Error("A world-state retirement must reference an active record.");
      const [existing] = active.splice(existingIndex, 1);
      normalized.push({ action, id, kind: existing.kind, name: existing.name, reason });
      continue;
    }

    if (action !== "upsert") throw new Error("Unsupported world-state update action.");
    const name = shortText(raw.name, 100);
    if (!name) throw new Error("A world-state record requires a name.");
    if (!WORLD_KINDS.has(raw.kind)) throw new Error("A world-state record requires a valid kind.");
    if (!WORLD_VISIBILITIES.has(raw.visibility)) throw new Error("A world-state record requires a visibility level.");
    const aim = shortText(raw.aim, 180);
    const state = shortText(raw.state, 180);
    const location = shortText(raw.location, 120);
    const trigger = shortText(raw.trigger, 140);
    if (!aim || !state) throw new Error("A world-state record requires a current aim and state.");

    const requestedId = raw.id == null ? "" : shortText(raw.id, 64).toLowerCase();
    if (requestedId && !WORLD_ID_PATTERN.test(requestedId)) throw new Error("World-state IDs must be short lowercase slugs.");
    const id = requestedId || uniqueWorldId("", name, active);
    const existingIndex = active.findIndex((record) => record.id === id);
    if (existingIndex < 0 && active.length >= MAX_ACTIVE_WORLD_RECORDS) {
      throw new Error(`The active world roster is limited to ${MAX_ACTIVE_WORLD_RECORDS}; retire an inactive record first.`);
    }
    const update = { action, id, kind: raw.kind, name, aim, state, location, visibility: raw.visibility, trigger, reason };
    if (existingIndex < 0) active.push({ ...update, updatedAt: null, sourceEventId: null });
    else active[existingIndex] = { ...active[existingIndex], ...update };
    normalized.push(update);
  }
  return normalized;
}

function applyWorldUpdates(campaign, updates, recordEvent, now = Date.now()) {
  const records = ensureWorldState(campaign);
  if (!Array.isArray(updates) || typeof recordEvent !== "function") return [];
  const changes = [];
  updates.forEach((update) => {
    if (update.action === "retire") {
      const index = records.findIndex((record) => record.id === update.id);
      if (index < 0) return;
      const [retired] = records.splice(index, 1);
      const event = recordEvent("world_state_retired", {
        worldId: retired.id, kind: retired.kind, reason: update.reason,
      });
      changes.push({ action: "retired", id: retired.id, name: retired.name, eventId: event?.id || null });
      return;
    }

    const existingIndex = records.findIndex((record) => record.id === update.id);
    const event = recordEvent("world_state_updated", {
      worldId: update.id, kind: update.kind, reason: update.reason,
    });
    const record = normalizeWorldRecord({
      ...update,
      updatedAt: now,
      sourceEventId: event?.id || null,
    });
    if (!record) return;
    if (existingIndex < 0) records.push(record);
    else records[existingIndex] = record;
    changes.push({ action: existingIndex < 0 ? "added" : "updated", id: record.id, name: record.name, eventId: event?.id || null });
  });
  return changes;
}

const worldStateApi = {
  MAX_ACTIVE_WORLD_RECORDS,
  MAX_WORLD_UPDATES_PER_TURN,
  ensureWorldState,
  normalizeWorldId,
  validateWorldUpdates,
  applyWorldUpdates,
};

if (typeof module !== "undefined" && module.exports) module.exports = worldStateApi;
if (typeof window !== "undefined") window.worldState = worldStateApi;
