"use strict";

const MEMORY_RESULT_LIMIT = 3;
const MEMORY_TEXT_LIMIT = 900;
const STOP_WORDS = new Set("a an and are as at be been but by can could did do for from had has have how i in into is it its me my of on or our she that the their them there these they this to was were what when where which who why with would you your".split(" "));

function memoryTokens(value) {
  return (String(value || "").toLowerCase().match(/[a-z0-9]{3,}/g) || []).filter((term) => !STOP_WORDS.has(term));
}

function sceneMemoryText(memory) {
  return [memory?.summary, memory?.sceneState].filter((part) => typeof part === "string" && part.trim()).join("\n").trim();
}

function archiveCurrentScene(session, makeId, createdAt = Date.now()) {
  if (!session || typeof session !== "object") return null;
  const summary = String(session.sceneSummary || "").trim();
  const sceneState = String(session.sceneState || "").trim();
  if (!summary && !sceneState) return null;
  session.sceneMemories ||= [];
  const record = {
    id: makeId(),
    title: `Scene ${session.sceneMemories.length + 1}`,
    summary,
    sceneState,
    createdAt,
  };
  session.sceneMemories.push(record);
  session.sceneSummary = "";
  session.sceneState = "";
  return record;
}

function retrieveRelevantMemories(sessions, query, options = {}) {
  const queryTerms = [...new Set(memoryTokens(query))];
  if (!queryTerms.length || !Array.isArray(sessions)) return [];
  const records = sessions.flatMap((session) => (Array.isArray(session?.sceneMemories) ? session.sceneMemories : [])
    .map((memory) => ({ session, memory, text: sceneMemoryText(memory) }))
    .filter((record) => record.text));
  (Array.isArray(options.items) ? options.items : []).forEach((item) => {
    const text = String(item?.text || "").trim();
    if (text) records.push({ session: { id: item.sessionId || null }, memory: item, text });
  });
  if (!records.length) return [];

  const documentFrequency = new Map();
  records.forEach(({ text }) => new Set(memoryTokens(text)).forEach((term) => {
    documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
  }));
  const now = Number.isFinite(options.now) ? options.now : Date.now();
  const limit = Math.max(1, Math.min(Number(options.limit) || MEMORY_RESULT_LIMIT, 5));
  const maxChars = Math.max(200, Math.min(Number(options.maxChars) || MEMORY_TEXT_LIMIT, 1400));
  return records.map(({ session, memory, text }) => {
    const terms = memoryTokens(text);
    const frequencies = new Map();
    terms.forEach((term) => frequencies.set(term, (frequencies.get(term) || 0) + 1));
    let score = 0;
    let matchedTerms = 0;
    queryTerms.forEach((term) => {
      const frequency = frequencies.get(term) || 0;
      if (!frequency) return;
      matchedTerms += 1;
      const idf = Math.log(1 + (records.length - (documentFrequency.get(term) || 0) + 0.5) / ((documentFrequency.get(term) || 0) + 0.5));
      score += idf * (1 + Math.log(frequency));
    });
    const ageDays = Math.max(0, (now - Number(memory.createdAt || 0)) / 86_400_000);
    score += 0.15 / (1 + ageDays / 30);
    return {
      sessionId: session.id || null,
      sceneId: memory.id || null,
      kind: memory.kind || "scene",
      title: memory.title || "Archived scene",
      createdAt: memory.createdAt || null,
      text: text.slice(0, maxChars),
      score,
      matchedTerms,
    };
  }).filter((memory) => memory.matchedTerms > 0)
    .sort((left, right) => right.score - left.score || (right.createdAt || 0) - (left.createdAt || 0))
    .slice(0, limit)
    .map(({ score, matchedTerms: _matchedTerms, ...memory }) => memory);
}

const campaignMemoryApi = { archiveCurrentScene, retrieveRelevantMemories };
if (typeof module !== "undefined" && module.exports) module.exports = campaignMemoryApi;
if (typeof window !== "undefined") window.campaignMemory = campaignMemoryApi;
