"use strict";

const path = require("node:path");
const { createHash, randomBytes } = require("node:crypto");
const { chmod, mkdir, readFile, readdir, rename, unlink, writeFile } = require("node:fs/promises");
const { getSettingsDirectory } = require("./settings-store");

const KNOWLEDGE_ROOT = path.join(__dirname, "knowledge");
const DEFAULT_LIMIT = 6;
const MAX_CHUNK_CHARS = 3200;
const OVERLAP_CHARS = 600;
const EMBEDDING_MODEL_ID = "onnx-community/all-MiniLM-L6-v2-ONNX";
const EMBEDDING_CACHE_VERSION = 1;
const EMBEDDING_BATCH_SIZE = 24;
const EMBEDDING_WINDOW_CHARS = 1500;
const STOP_WORDS = new Set((
  "a an and are as at be been being but by can could did do does for from had has have how i "
  + "in into is it its of on or should that the their them there these they this to was were what "
  + "when where which who why with would you your"
).split(/\s+/));

const SYNONYMS = new Map([
  ["botch", ["botches", "botched"]],
  ["dice", ["die", "roll", "rolls"]],
  ["roll", ["dice", "pool", "pools"]],
  ["difficulty", ["difficulties", "target"]],
  ["power", ["evocation", "evocations", "lore"]],
  ["house", ["houses"]],
  ["faction", ["factions"]],
  ["damage", ["health", "injury", "soak", "wound"]],
  ["reap", ["reaping", "faith"]],
  ["pistol", ["firearm", "firearms", "gun", "guns", "ranged", "weapon", "weapons"]],
  ["firearm", ["pistol", "pistols", "gun", "guns", "ranged", "weapon", "weapons"]],
  ["shot", ["shoot", "shooting", "firearm", "firearms", "pistol", "ranged"]],
  ["weapon", ["weapons", "pistol", "firearm", "firearms", "melee", "ranged"]],
  ["stat", ["stats", "attribute", "attributes", "ability", "abilities", "traits"]],
]);
const LORE_NAME_PATTERN = "firmament|winds?|celestials|flame|radiance|awakening|earth|forge|paths|patterns|portals|light|longing|storms|transfiguration|beast|wild|flesh|death|spirit|realms|fundament|humanity|chaos|contamination|violation";
const INTENT_KEYWORDS = new Set((
  `${LORE_NAME_PATTERN.replace(/\?/g, "")} reaping reap pact faith mortal human thrall ravaging ravage `
  + "firearm pistol gun rifle shotgun shooting shoot initiative stealth damage soak reaping"
).split(/[\s|]+/).filter(Boolean));

function editDistanceAtMostOne(left, right) {
  if (left === right) return true;
  if (Math.abs(left.length - right.length) > 1) return false;
  let leftIndex = 0;
  let rightIndex = 0;
  let edits = 0;
  while (leftIndex < left.length && rightIndex < right.length) {
    if (left[leftIndex] === right[rightIndex]) {
      leftIndex += 1;
      rightIndex += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (left.length === right.length && leftIndex + 1 < left.length && rightIndex + 1 < right.length
      && left[leftIndex] === right[rightIndex + 1] && left[leftIndex + 1] === right[rightIndex]) {
      leftIndex += 2;
      rightIndex += 2;
    } else if (left.length > right.length) leftIndex += 1;
    else if (right.length > left.length) rightIndex += 1;
    else {
      leftIndex += 1;
      rightIndex += 1;
    }
  }
  if (leftIndex < left.length || rightIndex < right.length) edits += 1;
  return edits <= 1;
}

function correctIntentTypos(value) {
  return String(value || "").replace(/[a-z]{4,}/gi, (word) => {
    const normalized = word.toLowerCase();
    if (INTENT_KEYWORDS.has(normalized)) return word;
    const matches = [...INTENT_KEYWORDS].filter((keyword) => keyword.length >= 4 && editDistanceAtMostOne(normalized, keyword));
    return matches.length === 1 ? matches[0] : word;
  });
}
const SEMANTIC_CONCEPTS = [
  ["faith_reaping", ["reaping", "reap faith", "harvest faith", "harvest belief", "take faith from a mortal", "take belief from a human", "steal faith", "draw faith", "mortal belief", "turn mortal belief into power", "regain faith"]],
  ["faith_pact", ["pact", "offered faith", "bargain", "deal with a mortal", "contract", "exchange faith", "trade a favor for faith", "promise a wish for worship", "ongoing faith", "daily faith"]],
  ["faith_ravaging", ["ravaging", "ravage", "taking too much", "drain a thrall", "drain a follower", "extra dice from a thrall", "borrow power from a follower"]],
  ["firearm_attack", ["firearm", "pistol", "gun", "shoot", "gunshot", "ranged attack", "pull the trigger", "bullet", "put a round through a target"]],
  ["called_shot", ["headshot", "forehead", "shoot in the head", "put a round through the forehead", "called shot", "targeting"]],
  ["sneaking", ["sneaking", "sneak", "quietly approach", "move without noise", "without being seen", "unnoticed"]],
  ["dice_pool", ["dice pool", "attribute and ability", "trait pair", "form a pool"]],
  ["initiative", ["initiative", "who acts first", "who goes first", "first to act", "turn order"]],
  ["apocalyptic_form", ["apocalyptic form", "revelatory form", "true form", "celestial form", "demonic form", "visage", "low torment abilities", "high torment abilities"]],
  ["torment_effect", ["high torment", "torment version", "tormented effect"]],
  ["healing", ["healing", "heal wounds", "heal a mortal", "restore health"]],
  ["damage_soak", ["soak", "health levels", "lethal damage", "damage roll"]],
  ["combat_mode", ["combat mode", "active combat", "enter combat mode", "end combat mode", "combat encounter state", "when does combat end", "combat exit conditions"]],
  ["earthbound_worship", ["earthbound worship", "worship ritual", "cult ritual", "ritual participants"]],
];

function normalizeConceptText(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[_’']/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
}

function semanticConceptVector(value) {
  const normalized = ` ${normalizeConceptText(value)} `;
  return SEMANTIC_CONCEPTS.map(([, aliases]) => aliases.some((alias) => normalized.includes(` ${normalizeConceptText(alias)} `)) ? 1 : 0);
}

function cosineSimilarity(left, right) {
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < Math.min(left.length, right.length); index += 1) {
    dot += left[index] * right[index];
    leftNorm += left[index] * left[index];
    rightNorm += right[index] * right[index];
  }
  return dot && leftNorm && rightNorm ? dot / Math.sqrt(leftNorm * rightNorm) : 0;
}

function retrievalFocusText(query) {
  const current = query.match(/Current player message:\s*([\s\S]*?)\s*--- Retrieval context ---/i)?.[1] || "";
  const pendingAction = query.match(/Declared action awaiting resolution after initiative:\s*([\s\S]*?)\s*--- End declared action ---/i)?.[1] || "";
  const pendingRoll = query.match(/Pending roll:\s*([^\r\n]+)/i)?.[1] || "";
  const sceneState = query.match(/Scene state:\s*([\s\S]*?)(?=\nRecent transcript:|\n(?:Current character|Player-reported|Pending roll):|$)/i)?.[1] || "";
  const resolutionHints = String(query || "").split(/\r?\n/)
    .filter((line) => /successful combat attack damage roll|damage roll successes applied to target/i.test(line)).join(" ");
  return [current, pendingAction, pendingRoll, sceneState, resolutionHints].filter(Boolean).join(" ").trim() || String(query || "");
}

function namedLoreSlug(query) {
  const correctedQuery = correctIntentTypos(query);
  const match = correctedQuery.match(new RegExp(`\\blore\\s+of\\s+(?:the\\s+)?(${LORE_NAME_PATTERN})\\b`, "i"));
  if (!match) return null;
  const name = match[1].toLowerCase();
  return name === "wind" ? "winds" : name;
}

function namedLoreFile(query) {
  const slug = namedLoreSlug(query);
  if (!slug) return null;
  const root = ["chaos", "contamination", "violation"].includes(slug)
    ? "knowledge/core_rules/earthbound_lores"
    : "knowledge/core_rules/lores";
  return `${root}/${slug}.md`;
}

function isNamedLoreQuery(query) {
  return namedLoreFile(query) !== null;
}

function faithSystemIntents(query) {
  const text = correctIntentTypos(query);
  const intents = new Set();
  if (/\breap(?:s|ed|ing)?\b|\bharvest(?:s|ed|ing)?\b.{0,40}\b(?:faith|belief)\b|\b(?:take|steal|draw|extract|gain|claim)\b.{0,40}\b(?:faith|belief)\b.{0,30}\b(?:mortal|human|thrall|source)\b|\b(?:take|steal|draw|extract|gain|claim)\b.{0,40}\b(?:mortal|human|thrall|source)\b.{0,25}\b(?:faith|belief)\b/i.test(text)) {
    intents.add("reaping");
  }
  if (/\bpacts?\b|\b(?:bargain|contract)s?\b|\bdeal\b.{0,50}\b(?:faith|mortal|human|thrall|worship|devotion|gift|power)\b|\b(?:offer(?:ed|ing)?|trade|exchange)\b.{0,40}\bfaith\b|\b(?:wish|service|gift|power)\b.{0,40}\b(?:in exchange for|for)\b.{0,25}\b(?:devotion|worship|faith|mortal)\b/i.test(text)) {
    intents.add("pact");
  }
  if (/\bravag(?:e|es|ed|ing)\b|\b(?:drain|siphon|overdraw|pull|draw)\b.{0,40}\b(?:thrall|source|follower|servant|extra faith|bonus dice)\b|\bextra dice\b.{0,40}\b(?:thrall|follower|servant)/i.test(text)) {
    intents.add("ravaging");
  }
  if (/\b(?:regain|recover|replenish|refill|restore|gain|get|collect|need)\b.{0,30}\bfaith\b|\bmore faith\b/i.test(text)) {
    intents.add("faith_gain");
  }
  return intents;
}

function isFirearmAttackQuery(query) {
  const text = correctIntentTypos(query);
  return /\b(?:pistol|pistols|firearm|firearms|gun|guns|rifle|rifles|shotgun|shotguns)\b/i.test(text)
    && /\b(?:shoot(?:s|ing)?|shot|fire(?:s|ing)?|gunshot|ranged attack|shoot at|fire at)\b/i.test(text);
}

function isApocalypticFormQuery(query) {
  const text = correctIntentTypos(query);
  return /\b(?:apocalyptic|revelatory)\s+form\b/i.test(text)
    || /\b(?:true|celestial|demonic|angelic)\s+(?:form|visage)\b/i.test(text)
    || /\b(?:assum(?:e|ing)|activat(?:e|ing)|manifest(?:s|ed|ing)?|transform(?:s|ed|ing)?|shift(?:s|ed|ing)?|take on)\b.{0,50}\b(?:visage|form)\b/i.test(text)
    || /\b(?:low|high)[-\s]+torment\b.{0,50}\b(?:form|ability|abilities|power|powers)\b/i.test(text)
    || /\b(?:form|visage)\s+(?:abilities|powers|description)\b/i.test(text)
    || /\b(?:abilities|powers|description)\b.{0,40}\b(?:form|visage)\b/i.test(text);
}

let indexPromise;
let embeddingModelPromise;
let embeddingIndexPromise;
let embeddingIndexReady;
let embeddingCacheLoadPromise;
let testEmbeddingGenerator;
const retrievalStatus = { semantic: "not_loaded", model: EMBEDDING_MODEL_ID, error: null };

function semanticDisabled() {
  return process.env.STORYTELLER_DISABLE_LOCAL_EMBEDDINGS === "1" || !!process.env.NODE_TEST_CONTEXT;
}

function embeddingCachePath() {
  return path.join(getSettingsDirectory(), "retrieval-embeddings-v1.json");
}

function embeddingModelCachePath() {
  return path.join(getSettingsDirectory(), "transformers-cache");
}

function embeddingCorpusHash(index) {
  const hash = createHash("sha256");
  hash.update(EMBEDDING_MODEL_ID);
  for (const chunk of index.chunks) hash.update(`${chunk.id}\0${chunk.title}\n${chunk.section}\n${chunk.text}\0`);
  return hash.digest("hex");
}

function embeddingWindows(chunk) {
  const prefix = `${chunk.title}\n${chunk.section}\n`;
  const text = chunk.text || "";
  if (text.length <= EMBEDDING_WINDOW_CHARS) return [`${prefix}${text}`];
  const windows = [];
  const step = EMBEDDING_WINDOW_CHARS - 200;
  for (let start = 0; start < text.length; start += step) {
    windows.push(`${prefix}${text.slice(start, start + EMBEDDING_WINDOW_CHARS)}`);
  }
  return windows;
}

async function loadEmbeddingPipeline() {
  if (!embeddingModelPromise) embeddingModelPromise = (async () => {
    await mkdir(embeddingModelCachePath(), { recursive: true, mode: 0o700 });
    if (process.platform !== "win32") await chmod(embeddingModelCachePath(), 0o700);
    const { env, pipeline } = await import("@huggingface/transformers");
    env.cacheDir = embeddingModelCachePath();
    env.useFSCache = true;
    retrievalStatus.semantic = "loading_model";
    const extractor = await pipeline("feature-extraction", EMBEDDING_MODEL_ID, { dtype: "q4" });
    if (retrievalStatus.semantic === "loading_model") retrievalStatus.semantic = embeddingIndexReady ? "ready" : "indexing";
    return extractor;
  })().catch((error) => {
    embeddingModelPromise = null;
    throw error;
  });
  return embeddingModelPromise;
}

async function embedTexts(texts) {
  if (testEmbeddingGenerator) return testEmbeddingGenerator(texts);
  const extractor = await loadEmbeddingPipeline();
  const output = await extractor(texts, { pooling: "mean", normalize: true });
  if (!Array.isArray(output.dims) || output.dims.length !== 2 || !output.data?.length) {
    throw new Error("The local embedding model returned an unexpected tensor shape.");
  }
  const [rowCount, dimension] = output.dims;
  return Array.from({ length: rowCount }, (_, row) => Float32Array.from(
    output.data.slice(row * dimension, (row + 1) * dimension),
  ));
}

function normalizeVector(vector) {
  let norm = 0;
  for (const value of vector) norm += value * value;
  norm = Math.sqrt(norm);
  if (!norm) return vector;
  const normalized = new Float32Array(vector.length);
  for (let index = 0; index < vector.length; index += 1) normalized[index] = vector[index] / norm;
  return normalized;
}

async function readCachedEmbeddingIndex(index, corpusHash) {
  try {
    const cached = JSON.parse(await readFile(embeddingCachePath(), "utf8"));
    if (cached.version !== EMBEDDING_CACHE_VERSION || cached.model !== EMBEDDING_MODEL_ID
      || cached.corpusHash !== corpusHash || cached.chunkIds?.length !== index.chunks.length
      || cached.chunkIds.some((id, position) => id !== index.chunks[position].id)
      || !Number.isInteger(cached.dimension) || cached.dimension < 1 || typeof cached.vectors !== "string") return null;
    const bytes = Buffer.from(cached.vectors, "base64");
    const expectedBytes = cached.chunkIds.length * cached.dimension * Float32Array.BYTES_PER_ELEMENT;
    if (bytes.length !== expectedBytes) return null;
    const values = new Float32Array(expectedBytes / Float32Array.BYTES_PER_ELEMENT);
    new Uint8Array(values.buffer).set(bytes);
    return {
      vectors: Array.from({ length: cached.chunkIds.length }, (_, row) =>
        values.slice(row * cached.dimension, (row + 1) * cached.dimension)),
      dimension: cached.dimension,
    };
  } catch (error) {
    if (error.code !== "ENOENT") retrievalStatus.error = error.message;
    return null;
  }
}

async function writeCachedEmbeddingIndex(index, corpusHash, vectors, dimension) {
  const directory = getSettingsDirectory();
  await mkdir(directory, { recursive: true, mode: 0o700 });
  if (process.platform !== "win32") await chmod(directory, 0o700);
  const flat = new Float32Array(vectors.length * dimension);
  vectors.forEach((vector, row) => flat.set(vector, row * dimension));
  const payload = JSON.stringify({
    version: EMBEDDING_CACHE_VERSION,
    model: EMBEDDING_MODEL_ID,
    corpusHash,
    chunkIds: index.chunks.map((chunk) => chunk.id),
    dimension,
    vectors: Buffer.from(flat.buffer).toString("base64"),
  });
  const destination = embeddingCachePath();
  const temporary = path.join(directory, `.retrieval-embeddings-${randomBytes(8).toString("hex")}.tmp`);
  try {
    await writeFile(temporary, payload, { encoding: "utf8", mode: 0o600, flag: "wx" });
    if (process.platform !== "win32") await chmod(temporary, 0o600);
    await rename(temporary, destination);
    if (process.platform !== "win32") await chmod(destination, 0o600);
  } catch (error) {
    try { await unlink(temporary); } catch {}
    throw error;
  }
}

async function buildSemanticEmbeddingIndex(index, corpusHash) {
  const vectors = Array(index.chunks.length);
  const owners = [];
  const texts = [];
  index.chunks.forEach((chunk, chunkIndex) => {
    for (const window of embeddingWindows(chunk)) {
      owners.push(chunkIndex);
      texts.push(window);
    }
  });
  const sums = Array.from({ length: index.chunks.length }, () => null);
  const counts = new Uint16Array(index.chunks.length);
  let dimension = 0;
  retrievalStatus.semantic = "indexing";
  for (let offset = 0; offset < texts.length; offset += EMBEDDING_BATCH_SIZE) {
    const batchTexts = texts.slice(offset, offset + EMBEDDING_BATCH_SIZE);
    const batchVectors = await embedTexts(batchTexts);
    if (batchVectors.length !== batchTexts.length) throw new Error("The local embedding model returned the wrong number of vectors.");
    for (let indexInBatch = 0; indexInBatch < batchVectors.length; indexInBatch += 1) {
      const vector = batchVectors[indexInBatch];
      if (!dimension) dimension = vector.length;
      if (vector.length !== dimension) throw new Error("The local embedding model returned inconsistent vector dimensions.");
      const owner = owners[offset + indexInBatch];
      if (!sums[owner]) sums[owner] = new Float32Array(dimension);
      for (let position = 0; position < dimension; position += 1) sums[owner][position] += vector[position];
      counts[owner] += 1;
    }
  }
  const averaged = sums.map((sum, indexInCorpus) => {
    if (!sum || !counts[indexInCorpus]) throw new Error("A knowledge chunk did not receive a semantic embedding.");
    for (let position = 0; position < dimension; position += 1) sum[position] /= counts[indexInCorpus];
    return normalizeVector(sum);
  });
  if (!testEmbeddingGenerator) await writeCachedEmbeddingIndex(index, corpusHash, averaged, dimension);
  return { vectors: averaged, dimension };
}

function startSemanticEmbeddingBuild(index, corpusHash) {
  if (!embeddingIndexPromise) {
    retrievalStatus.semantic = "indexing";
    embeddingIndexPromise = buildSemanticEmbeddingIndex(index, corpusHash).then((built) => {
      embeddingIndexReady = built;
      retrievalStatus.semantic = "ready";
      retrievalStatus.error = null;
      return built;
    }).catch((error) => {
      retrievalStatus.semantic = "unavailable";
      retrievalStatus.error = String(error?.message || error).slice(0, 500);
      embeddingIndexReady = null;
      return null;
    });
  }
  return embeddingIndexPromise;
}

async function semanticEmbeddingIndex(index, options = {}) {
  if (semanticDisabled() && !testEmbeddingGenerator) {
    retrievalStatus.semantic = "disabled_for_tests";
    return null;
  }
  if (embeddingIndexReady) return embeddingIndexReady;
  if (!embeddingCacheLoadPromise) {
    retrievalStatus.semantic = "loading_cache";
    embeddingCacheLoadPromise = (async () => {
      const corpusHash = embeddingCorpusHash(index);
      const cached = testEmbeddingGenerator ? null : await readCachedEmbeddingIndex(index, corpusHash);
      if (cached) {
        embeddingIndexReady = cached;
        retrievalStatus.semantic = "ready";
        retrievalStatus.error = null;
        return { corpusHash, cached };
      }
      return { corpusHash, cached: null };
    })().catch((error) => {
      retrievalStatus.semantic = "unavailable";
      retrievalStatus.error = String(error?.message || error).slice(0, 500);
      return null;
    });
  }
  const cacheResult = await embeddingCacheLoadPromise;
  if (!cacheResult) return null;
  if (cacheResult.cached) return cacheResult.cached;
  const buildPromise = startSemanticEmbeddingBuild(index, cacheResult.corpusHash);
  if (options.wait || testEmbeddingGenerator) return buildPromise;
  return null;
}

async function semanticQueryEmbedding(text, index) {
  const semanticIndex = await semanticEmbeddingIndex(index, { wait: !!testEmbeddingGenerator });
  if (!semanticIndex) return null;
  try {
    const queryWindows = embeddingWindows({ title: "Player action", section: "Retrieval focus", text: String(text || "").slice(0, 8000) });
    const vectors = await embedTexts(queryWindows);
    if (vectors.some((vector) => vector.length !== semanticIndex.dimension)) throw new Error("Query and knowledge embeddings have different dimensions.");
    const average = new Float32Array(semanticIndex.dimension);
    for (const vector of vectors) {
      for (let position = 0; position < average.length; position += 1) average[position] += vector[position] / vectors.length;
    }
    return { ...semanticIndex, queryVector: normalizeVector(average) };
  } catch (error) {
    retrievalStatus.semantic = "unavailable";
    retrievalStatus.error = String(error?.message || error).slice(0, 500);
    return null;
  }
}

function tokenize(value) {
  const normalized = String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[_’']/g, " ");
  const rawWords = normalized.match(/[a-z0-9]+/g)?.filter((word) => (word.length > 1 || /^\d$/.test(word)) && !STOP_WORDS.has(word)) || [];
  const words = [];
  for (const word of rawWords) {
    words.push(word);
    if (word.endsWith("ies") && word.length > 4) words.push(`${word.slice(0, -3)}y`);
    else if (word.endsWith("ses") || word.endsWith("xes") || word.endsWith("zes") || word.endsWith("ches") || word.endsWith("shes")) words.push(word.slice(0, -2));
    else if (word.endsWith("s") && !word.endsWith("ss") && word.length > 4) words.push(word.slice(0, -1));
  }
  return words;
}

function expandQueryTerms(query) {
  const terms = new Set(tokenize(query));
  for (const term of [...terms]) {
    if (term.endsWith("ies") && term.length > 4) terms.add(`${term.slice(0, -3)}y`);
    if (term.endsWith("s") && term.length > 3) terms.add(term.slice(0, -1));
    for (const [key, values] of SYNONYMS) {
      if (term === key || values.includes(term)) {
        terms.add(key);
        values.forEach((value) => terms.add(value));
      }
    }
  }
  return [...terms];
}

function deletionKeys(term) {
  const keys = new Set();
  for (let index = 0; index < term.length; index += 1) keys.add(`${term.slice(0, index)}${term.slice(index + 1)}`);
  return keys;
}

function expandQueryTermsWithTypos(query, index) {
  const terms = new Set(expandQueryTerms(query));
  for (const token of tokenize(query)) {
    if (token.length < 5 || index.documentFrequency.has(token)) continue;
    const candidates = new Set();
    for (const key of deletionKeys(token)) {
      for (const candidate of index.fuzzyIndex.get(key) || []) candidates.add(candidate);
    }
    const matches = [...candidates]
      .filter((candidate) => editDistanceAtMostOne(token, candidate))
      .sort((left, right) => (index.documentFrequency.get(right) || 0) - (index.documentFrequency.get(left) || 0))
      .slice(0, 2);
    for (const candidate of matches) {
      for (const expanded of expandQueryTerms(candidate)) terms.add(expanded);
    }
  }
  return [...terms];
}

function parseFrontMatter(markdown) {
  const match = markdown.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  if (!match) return { metadata: {}, body: markdown };
  const metadata = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([a-zA-Z_]+):\s*(.*)$/);
    if (!field) continue;
    const [, key, rawValue] = field;
    const value = rawValue.trim();
    if (key === "topics") {
      metadata[key] = [...(value.matchAll(/[\w-]+/g))].map((item) => item[0].toLowerCase());
    } else {
      metadata[key] = value.replace(/^(["'])(.*)\1$/, "$2");
    }
  }
  return { metadata, body: markdown.slice(match[0].length) };
}

function splitLongSection(sectionText, maxChars = MAX_CHUNK_CHARS) {
  if (sectionText.length <= maxChars) return [sectionText.trim()].filter(Boolean);
  const paragraphs = sectionText.split(/\n\s*\n/);
  const chunks = [];
  let current = "";
  for (const paragraph of paragraphs) {
    if (paragraph.length > maxChars) {
      if (current.trim()) chunks.push(current.trim());
      current = "";
      let start = 0;
      while (start < paragraph.length) {
        const end = Math.min(start + maxChars, paragraph.length);
        chunks.push(paragraph.slice(start, end).trim());
        if (end === paragraph.length) break;
        start = Math.max(start + 1, end - OVERLAP_CHARS);
      }
      continue;
    }
    const candidate = current ? `${current}\n\n${paragraph}` : paragraph;
    if (candidate.length <= maxChars) current = candidate;
    else {
      chunks.push(current.trim());
      current = paragraph;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

function extractSections(body) {
  const lines = body.split(/\r?\n/);
  const title = lines.find((line) => /^#\s+/.test(line))?.replace(/^#\s+/, "").trim() || "Knowledge note";
  const sections = [];
  let headingStack = [];
  let currentLines = [];
  const flush = () => {
    const text = currentLines.join("\n").trim();
    if (text) sections.push({ section: headingStack.join(" / ") || title, text: `${headingStack.map((heading) => `## ${heading}`).join("\n")}\n\n${text}`.trim() });
    currentLines = [];
  };

  for (const line of lines) {
    const heading = line.match(/^(#{2,4})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      flush();
      const level = heading[1].length - 2;
      headingStack = headingStack.slice(0, level);
      headingStack[level] = heading[2].trim();
      continue;
    }
    if (/^#\s+/.test(line)) continue;
    currentLines.push(line);
  }
  flush();
  if (!sections.length && body.trim()) sections.push({ section: title, text: body.trim() });
  return { title, sections };
}

function pageReferences(text, fallback) {
  const references = [];
  const pattern = /\bpp?\.\s*(\d+(?:\s*[-–]\s*\d+)?(?:\s*,\s*\d+(?:\s*[-–]\s*\d+)?)*)/gi;
  for (const match of text.matchAll(pattern)) {
    const value = match[1].replace(/\s+/g, "");
    if (!references.includes(value)) references.push(value);
    if (references.length >= 8) break;
  }
  return references.length ? references.join(", ") : (fallback || "");
}

async function findMarkdownFiles(directory = KNOWLEDGE_ROOT) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await findMarkdownFiles(fullPath));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md") && !["readme.md", "source_index.md"].includes(entry.name.toLowerCase())) files.push(fullPath);
  }
  return files;
}

async function buildIndex() {
  const files = (await findMarkdownFiles()).sort((left, right) => left.localeCompare(right));
  const chunks = [];
  for (const fullPath of files) {
    const markdown = await readFile(fullPath, "utf8");
    const { metadata, body } = parseFrontMatter(markdown);
    const { title, sections } = extractSections(body);
    const relativePath = path.relative(__dirname, fullPath).split(path.sep).join("/");
    const fileLabel = relativePath.replace(/^knowledge\//, "").replace(/\.md$/i, "");
    for (const item of sections) {
      const levelMarker = item.section.match(/(?:^|\/)\s*(•{1,5})\s/);
      const evocationLevel = levelMarker ? levelMarker[1].length : null;
      for (const text of splitLongSection(item.text)) {
        const levelWords = evocationLevel ? `evocation level ${evocationLevel} ${["", "first one", "second two", "third three", "fourth four", "fifth five"][evocationLevel]}` : "";
        // Keep file-level topics out of the per-chunk BM25 text. Duplicating those
        // tags into every section makes an entire file look like each topic belongs
        // equally to every chunk (e.g. a general Earthbound intro outranks possession).
        const searchable = `${title}\n${item.section}\n${fileLabel.replace(/[\/_-]/g, " ")}\n${levelWords}\n${text}`;
        const terms = tokenize(searchable);
        const termCounts = new Map();
        for (const term of terms) termCounts.set(term, (termCounts.get(term) || 0) + 1);
        chunks.push({
          id: `${relativePath}#${item.section}#${chunks.length}`,
          file: relativePath,
          fileLabel,
          contentType: metadata.content_type || "reference",
          informationScope: metadata.information_scope || "player_and_storyteller",
          source: metadata.source || "Demon: The Fallen knowledge base",
          bookPages: metadata.book_pages || "",
          verifiedPdfPages: metadata.verified_pdf_pages || "",
          topics: metadata.topics || [],
          title,
          section: item.section,
          evocationLevel,
          text,
          terms,
          termCounts,
          length: terms.length,
          searchable: searchable.toLowerCase(),
          semanticVector: semanticConceptVector(`${searchable}\n${(metadata.topics || []).join(" ")}`),
        });
      }
    }
  }

  const documentFrequency = new Map();
  for (const chunk of chunks) {
    for (const term of new Set(chunk.terms)) documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
  }
  const fuzzyIndex = new Map();
  for (const term of documentFrequency.keys()) {
    if (term.length < 5) continue;
    for (const key of deletionKeys(term)) {
      if (!fuzzyIndex.has(key)) fuzzyIndex.set(key, new Set());
      fuzzyIndex.get(key).add(term);
    }
  }
  const averageLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0) / Math.max(chunks.length, 1);
  return { chunks, documentFrequency, fuzzyIndex, averageLength };
}

function knowledgeIndex() {
  if (!indexPromise) indexPromise = buildIndex().catch((error) => {
    indexPromise = null;
    throw error;
  });
  return indexPromise;
}

function scoreChunk(chunk, query, queryTerms, index) {
  const { chunks, documentFrequency, averageLength } = index;
  const k1 = 1.2;
  const b = 0.72;
  let score = 0;
  for (const term of queryTerms) {
    const frequency = chunk.termCounts.get(term) || 0;
    if (!frequency) continue;
    const df = documentFrequency.get(term) || 0;
    const idf = Math.log(1 + (chunks.length - df + 0.5) / (df + 0.5));
    score += idf * ((frequency * (k1 + 1)) / (frequency + k1 * (1 - b + b * chunk.length / averageLength)));
  }

  const queryWords = tokenize(query);
  const currentMessage = query.match(/Current player message:\s*([\s\S]*?)\s*--- Retrieval context ---/i)?.[1] || query;
  const currentLoreLevel = requestedLoreLevel(currentMessage);
  const requestedLevel = currentLoreLevel ?? requestedLoreLevel(query);
  if (requestedLevel !== null && chunk.evocationLevel !== null) {
    score += chunk.evocationLevel === requestedLevel ? 18 : -5;
  }
  const uniqueQueryWords = [...new Set(queryWords)];
  const queryMentionsLore = /\blore(?:s)?\b/i.test(query);
  const namesSpecificLore = namedLoreSlug(query) !== null;
  const generalLoreRoutingQuery = queryMentionsLore
    && /\b(paths?|evocations?|mechanics?|specific|where|work)\b/i.test(query)
    && !namesSpecificLore;
  const earthboundWorshipQuery = /\bearthbound\b/i.test(query) && /\b(worship|ritual|cult|faith)\b/i.test(query);
  const earthboundPossessionQuery = /\bearthbound\b/i.test(query) && /\b(possess|possession|holy ground|reliquary)\b/i.test(query);
  const earthboundOverviewQuery = /\bearthbound\b/i.test(query)
    && (/\b(ordinary|overview|identity|different|difference)\b/i.test(query) || /\bnot\b.{0,30}\b(fallen|demons?)\b/i.test(query));
  const earthboundOriginQuery = /\bearthbound\b/i.test(query)
    && /\b(origin|origins|arose|arise|summoned|archduke|archdukes)\b/i.test(query);
  const loreSlug = namedLoreSlug(currentMessage);
  const earthboundLoreQuery = ["chaos", "contamination", "violation"].includes(loreSlug);
  const loreFileSuffix = earthboundLoreQuery
    ? `/earthbound_lores/${loreSlug}.md`
    : `/lores/${loreSlug}.md`;
  const searchActionQuery = /\b(?:search(?:ing)?|look(?:ing)?\s+(?:around|for)|glance(?:s|d)?\s+around|scan(?:ning)?\s+(?:the\s+)?(?:area|room|surroundings)|find(?:ing)?\s+(?:a|the|any)\s+(?:weapon|object|item|thing|clue))\b/i.test(currentMessage);
  const stealthActionQuery = /\b(?:sneak(?:ing)?|stealth|quiet(?:ly)?|tiptoe(?:ing)?|creep(?:ing)?|unnoticed|without\s+(?:being\s+)?seen|avoid(?:ing)?\s+detection)\b/i.test(currentMessage);
  const faithIntents = faithSystemIntents(currentMessage);
  const reapingQuery = faithIntents.has("reaping");
  const normalDifficultyQuery = /\b(normal|standard|average)\b/i.test(query) && /\bdifficulty\b/i.test(query);
  const actionTypesQuery = /\b(simple|extended|resisted|teamwork)\b/i.test(query) && /\b(action|actions|roll|rolls|resolution)\b/i.test(query);
  const combatSequenceQuery = /\b(combat|fight)\b/i.test(query) && /\b(turn|turns|stage|stages|action|actions|sequence|structured)\b/i.test(query);
  const dicePoolSuccessQuery = /\b(pool|pools|dice)\b/i.test(query) && /\b(success|successes|difficulty|fail|failure|botch)\b/i.test(query);
  const combatDamageQuery = /\b(combat|attack|damage|health|injury|soak)\b/i.test(query)
    && /\b(damage|health|injury|soak)\b/i.test(query);
  const initiativeQuery = /\bwho\s+(?:acts|goes)\s+first\b|\bturn order\b|\bacting order\b|\binitiative order\b/i.test(query);
  const supplementaryHouseThemes = /\bhouse\b/i.test(query)
    && /\b(role|roles|theme|themes|identity|associated)\b/i.test(query)
    && /(?:rising wind|fire and stone|indigo night|restless deeps|blood and bone|falling night|morning star|asharu|annunaki|neberu|lammasu|rabisu|halaku|namaru)/i.test(query);
  const npcStatQuery = /\b(stats?|statistics|attributes?|abilities|traits?)\b/i.test(query)
    && /\b(npc|antagonist|devil|scourge|demon|guard|sample)\b/i.test(query);
  const titleTerms = new Set(tokenize(chunk.title));
  const sectionTerms = new Set(tokenize(chunk.section));
  const topicTerms = new Set(chunk.topics.flatMap(tokenize));
  const fileTerms = new Set(tokenize(chunk.fileLabel.replace(/[\/_-]/g, " ")));
  for (const word of uniqueQueryWords) {
    if (titleTerms.has(word)) score += 1.5;
    if (sectionTerms.has(word)) score += 7;
    if (topicTerms.has(word)) score += 1.6;
    if (fileTerms.has(word)) score += 0.8;
  }

  if (generalLoreRoutingQuery) {
    if (chunk.file.endsWith("/06_demonic_powers.md")) score += 28;
    if (chunk.file.endsWith("/07_lore.md")) score += 30;
    if (chunk.file.endsWith("/lores/index.md")) score += 12;
  }
  if (normalDifficultyQuery) {
    if (chunk.file.endsWith("/03_dice_mechanics.md") && /\bDifficulty\b/i.test(chunk.section)) score += 36;
    if (chunk.file.endsWith("/04_combat.md") && /\bDifficulty\b/i.test(chunk.section)) score += 16;
  }
  if (actionTypesQuery && chunk.file.endsWith("/03_dice_mechanics.md")) {
    if (/Types of Actions/i.test(chunk.section) && !chunk.section.includes("/")) score += 120;
    if (/Extended Actions|Resisted Actions|Teamwork/i.test(chunk.section)) score += 18;
  }
  if (dicePoolSuccessQuery && chunk.file.endsWith("/03_dice_mechanics.md")) {
    if (/Ratings and Dice Pools/i.test(chunk.section)) score += 24;
    if (/Successes, Failures and Botches/i.test(chunk.section)) score += 24;
  }
  if (combatSequenceQuery && chunk.file.endsWith("/04_combat.md")) {
    if (/Stage One: Initiative[^/]*$/i.test(chunk.section)) score += 72;
    if (/Stage Two: Attack[^/]*$/i.test(chunk.section)) score += 72;
    if (/Stage Three: Resolution[^/]*$/i.test(chunk.section)) score += 72;
  }
  if (initiativeQuery && chunk.file.endsWith("/04_combat.md") && /Stage One: Initiative/i.test(chunk.section)) score += 130;
  if (combatDamageQuery && chunk.file.endsWith("/04_combat.md")) {
    if (/Damage Types/i.test(chunk.section)) score += 100;
    if (/Applying Damage/i.test(chunk.section)) score += 28;
    if (/Soak/i.test(chunk.section) && /\bsoak\b/i.test(query)) score += 46;
    if (/Health Chart|Wound Penalties|Incapacitated/i.test(chunk.section)) score += 40;
    if (/Stage Three: Resolution/i.test(chunk.section)) score += 18;
  }
  if (earthboundWorshipQuery) {
    if (chunk.file.endsWith("/earthbound_backgrounds.md")) score += 24;
    if (chunk.file.endsWith("/earthbound_powers.md")) score += 18;
  }
  if (earthboundPossessionQuery && chunk.file.endsWith("/earthbound_powers.md")) {
    score += 30;
    if (/\bPossession\b/i.test(chunk.section) && /\bpossess(?:ion)?\b/i.test(query)) score += 36;
    if (/\bFaith as a weapon\b/i.test(chunk.section) && /holy ground/i.test(query)) score += 36;
  }
  if (earthboundOverviewQuery && chunk.file.endsWith("/setting/earthbound.md")) score += 32;
  if (earthboundOriginQuery && chunk.file.endsWith("/setting/earthbound.md")) score += 55;
  if (reapingQuery && chunk.file.endsWith("/10_faith_thralls_and_rituals.md")) {
    if (/Reaping Faith[^/]*\/ Procedure/i.test(chunk.section)) score += 115;
    if (/Reaping Faith[^/]*\/ Yield/i.test(chunk.section)) score += 105;
    if (/Reaping Faith[^/]*\/ What counts as an attempt/i.test(chunk.section)) score += 85;
    if (/Reaping Faith[^/]*\/ Limits/i.test(chunk.section)) score += 45;
  }
  if (reapingQuery && chunk.file.endsWith("/08_other_rules.md") && /Reaping/i.test(chunk.section)) score += 45;
  if ((faithIntents.has("pact") || faithIntents.has("faith_gain")) && chunk.file.endsWith("/10_faith_thralls_and_rituals.md")) {
    if (/Offered Faith[^/]*\/ The pact/i.test(chunk.section)) score += 105;
    if (/Offered Faith[^/]*\/ (?:Timing|Diverting the offering)/i.test(chunk.section)) score += 85;
    if (/States of Grace|Offered Faith \(/i.test(chunk.section)) score += 45;
  }
  if (faithIntents.has("ravaging") && chunk.file.endsWith("/10_faith_thralls_and_rituals.md")) {
    if (/Taking Too Much[^/]*\/ (?:How the draw works|Bonus dice)/i.test(chunk.section)) score += 105;
    if (/Taking Too Much[^/]*\/ (?:The price the thralls pay|Aftermath)/i.test(chunk.section)) score += 85;
  }
  if (loreSlug && chunk.file.endsWith(loreFileSuffix)) score += 110;
  if (earthboundLoreQuery && chunk.file.endsWith("/earthbound_lores/index.md")) score += 55;
  if (loreSlug && /\b(torment|tormented|high[- ]torment)\b/i.test(currentMessage)
    && chunk.file.endsWith("/06_demonic_powers.md") && /Torment/i.test(chunk.section)) score += 85;
  if (/\bcombat\b/i.test(currentMessage) && /\b(start|begin|enter|initiative|fight)\b/i.test(currentMessage)
    && chunk.file.endsWith("/04_combat.md") && /Types of Combat|Stage One: Initiative/i.test(chunk.section)) score += 110;
  if (searchActionQuery && chunk.file.endsWith("/02_attributes_and_abilities.md")) {
    if (/(?:^|\/)\s*Perception\b/i.test(chunk.section)) score += 90;
    if (/(?:^|\/)\s*Alertness\b/i.test(chunk.section)) score += 70;
  }
  if (searchActionQuery && chunk.file.endsWith("/03_dice_mechanics.md")) {
    if (/Ratings and Dice Pools/i.test(chunk.section)) score += 34;
    if (/^Difficulty$/i.test(chunk.section)) score += 34;
  }
  if (stealthActionQuery && chunk.file.endsWith("/02_attributes_and_abilities.md")) {
    if (/(?:^|\/)\s*Stealth\b/i.test(chunk.section)) score += 100;
    if (/(?:^|\/)\s*Dexterity\b/i.test(chunk.section)) score += 45;
  }
  if (stealthActionQuery && chunk.file.endsWith("/09_dramatic_feats.md") && /Sneaking/i.test(chunk.section)) score += 115;
  if (stealthActionQuery && chunk.file.endsWith("/03_dice_mechanics.md") && /^Difficulty$/i.test(chunk.section)) score += 24;
  if (supplementaryHouseThemes && /(?:^|\/)\s*Supplement account\b/i.test(chunk.section)) score += 30;
  if (npcStatQuery && chunk.contentType.includes("npc")) {
    score += 14;
    if (/\|\s*(?:Attributes|Abilities|Trait|Willpower)/i.test(chunk.text)) score += 24;
    if (/\b(?:Devil|Scourge|Malefactor|Fiend|Defiler|Devourer|Slayer)\b/i.test(chunk.section)) score += 10;
  }

  const firearmQuery = /\b(pistol|pistols|firearm|firearms|gun|guns|rifle|rifles|shotgun|shotguns)\b/i.test(query);
  const damageResolutionQuery = firearmQuery && /\b(damage|soak|resolution|resolve|success|successes)\b/i.test(query);
  if (firearmQuery) {
    if (/\bRanged Weapons\b/i.test(chunk.section)) score += damageResolutionQuery ? 100 : 24;
    else if (/Ranged[- ]Combat Maneuvers|Ranged-Combat Maneuver Table/i.test(chunk.section)) score += damageResolutionQuery ? 0 : 6;
    if (/Stage Three: Resolution/i.test(chunk.section)) score += damageResolutionQuery ? 70 : 15;
    if (damageResolutionQuery) {
      if (/\bsoak\b/i.test(query) && /(?:^|\/)\s*Soak\b/i.test(chunk.section)) score += 80;
    }
  }
  if (/\btackle\b/i.test(query) && /\bClose Combat Maneuvers\b/i.test(chunk.section)) score += 22;
  if (/\b(clinch|grapple|hold)\b/i.test(query) && /\bClose Combat Maneuvers\b/i.test(chunk.section)) score += 18;
  if (/\b(melee|knife|sword|club|axe|weapon|weapons)\b/i.test(query) && /\bMelee Weapons\b/i.test(chunk.section)) score += 18;

  const phrase = queryWords.join(" ");
  if (phrase.length > 10 && chunk.searchable.includes(phrase)) score += 5;
  if (chunk.contentType.includes("npc") && /\b(npc|antagonist|profile|stats|traits)\b/i.test(query)) score += 0.4;
  return score;
}

function makeExcerpt(text, maxChars = 900) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

function requestedLoreLevel(query) {
  if (!/\b(lore|evocation|power)\b/i.test(query)) return null;
  const numeric = query.match(/\b([1-5])(?:st|nd|rd|th)?\b/i);
  if (numeric) return Number(numeric[1]);
  const wordLevel = query.match(/\b(first|second|third|fourth|fifth|one|two|three|four|five)[ -]?(?:dot|level|rank)?\b/i);
  if (wordLevel) {
    const levels = { first: 1, one: 1, second: 2, two: 2, third: 3, three: 3, fourth: 4, four: 4, fifth: 5, five: 5 };
    return levels[wordLevel[1].toLowerCase()] ?? null;
  }
  const dots = query.match(/•{1,5}/);
  return dots ? dots[0].length : null;
}

async function retrieveKnowledge(query, options = {}) {
  const cleanQuery = String(query || "").trim();
  if (!cleanQuery) return [];
  const index = await knowledgeIndex();
  const terms = expandQueryTermsWithTypos(cleanQuery, index);
  const focusQuery = retrievalFocusText(cleanQuery);
  const focusTerms = expandQueryTerms(focusQuery);
  if (!terms.length && !focusTerms.length) return [];
  const queryVector = semanticConceptVector(focusQuery);
  const denseEmbedding = await semanticQueryEmbedding(focusQuery, index);
  const limit = Math.max(1, Math.min(Number(options.limit) || DEFAULT_LIMIT, 10));
  const maxPerFile = Math.max(1, Math.min(Number(options.maxPerFile) || 1, 5));
  const minimumScore = Number.isFinite(options.minimumScore) ? options.minimumScore : 2.25;
  const filePrefix = typeof options.filePrefix === "string" ? options.filePrefix : "";
  const sectionIncludes = typeof options.sectionIncludes === "string" ? options.sectionIncludes : "";
  const eligible = index.chunks.filter((chunk) => (!filePrefix || chunk.file.startsWith(filePrefix))
    && (!sectionIncludes || chunk.section.includes(sectionIncludes)));
  const chunkPosition = new Map(index.chunks.map((chunk, position) => [chunk.id, position]));
  const lexical = eligible.map((chunk) => ({
    chunk,
    contextScore: scoreChunk(chunk, cleanQuery, terms, index),
    focusScore: scoreChunk(chunk, focusQuery, focusTerms, index),
  }));
  const candidateLimit = Math.min(eligible.length, Math.max(80, limit * 12));
  const contextCandidates = [...lexical].sort((left, right) => right.contextScore - left.contextScore).slice(0, candidateLimit);
  const focusCandidates = [...lexical].sort((left, right) => right.focusScore - left.focusScore).slice(0, candidateLimit);
  const semanticCandidates = eligible.map((chunk) => ({ chunk, conceptScore: cosineSimilarity(chunk.semanticVector, queryVector) }))
    .filter((item) => item.conceptScore > 0)
    .sort((left, right) => right.conceptScore - left.conceptScore)
    .slice(0, candidateLimit);
  const denseCandidates = denseEmbedding
    ? eligible.map((chunk) => ({
      chunk,
      denseScore: cosineSimilarity(denseEmbedding.vectors[chunkPosition.get(chunk.id)], denseEmbedding.queryVector),
    }))
      .filter((item) => item.denseScore > 0)
      .sort((left, right) => right.denseScore - left.denseScore)
      .slice(0, candidateLimit)
    : [];
  const candidateById = new Map();
  for (const item of [...contextCandidates, ...focusCandidates]) {
    candidateById.set(item.chunk.id, { ...item, conceptScore: 0, denseScore: 0 });
  }
  for (const item of [...semanticCandidates, ...denseCandidates]) {
    const existing = candidateById.get(item.chunk.id);
    candidateById.set(item.chunk.id, {
      chunk: item.chunk,
      contextScore: existing?.contextScore || 0,
      focusScore: existing?.focusScore || 0,
      conceptScore: Math.max(existing?.conceptScore || 0, item.conceptScore || 0),
      denseScore: Math.max(existing?.denseScore || 0, item.denseScore || 0),
    });
  }
  const ranked = [...candidateById.values()]
    .map((item) => ({ ...item, score: item.focusScore * 0.65 + item.contextScore * 0.35 + item.conceptScore * 6 + item.denseScore * 18 }))
    .filter((item) => item.score >= minimumScore)
    .sort((left, right) => right.score - left.score || left.chunk.file.localeCompare(right.chunk.file));

  const results = [];
  const counts = new Map();
  for (const { chunk, score } of ranked) {
    const count = counts.get(chunk.file) || 0;
    if (count >= maxPerFile) continue;
    counts.set(chunk.file, count + 1);
    results.push({
      file: chunk.file,
      content_type: chunk.contentType,
      information_scope: chunk.informationScope,
      title: chunk.title,
      section: chunk.section,
      page: pageReferences(chunk.text, chunk.bookPages),
      excerpt: makeExcerpt(chunk.text),
      text: chunk.text,
      score: Number(score.toFixed(3)),
    });
    if (results.length >= limit) break;
  }
  return results;
}

async function retrieveCharacterMeritFlawSupport(names, priorityText = "") {
  const uniqueNames = [...new Set((Array.isArray(names) ? names : [])
    .filter((name) => typeof name === "string")
    .map((name) => name.trim().slice(0, 100))
    .filter(Boolean))];
  const priority = String(priorityText || "").toLocaleLowerCase();
  uniqueNames.sort((left, right) => Number(priority.includes(right.toLocaleLowerCase())) - Number(priority.includes(left.toLocaleLowerCase())));

  const results = await Promise.all(uniqueNames.map((name) => retrieveKnowledge(
    `${name} Merit Flaw category type cost mechanical effect`,
    {
      limit: 1,
      maxPerFile: 1,
      minimumScore: 0,
      filePrefix: "knowledge/core_rules/merits_and_flaws.md",
      sectionIncludes: name,
    },
  )));
  return results.flat().filter((source, index, sources) =>
    sources.findIndex((candidate) => candidate.file === source.file && candidate.section === source.section) === index);
}

async function retrieveNamedLoreSupport(query) {
  const loreFile = namedLoreFile(query);
  if (!loreFile) return [];
  const isEarthboundLore = loreFile.includes("/earthbound_lores/");
  const focusedSources = await Promise.all([
    retrieveKnowledge(query, {
      limit: 2,
      maxPerFile: 2,
      minimumScore: 0,
      filePrefix: loreFile,
    }),
    retrieveKnowledge(`${query} evocation pool difficulty Torment Faith`, {
      limit: 2,
      maxPerFile: 2,
      minimumScore: 0,
      filePrefix: isEarthboundLore
        ? "knowledge/core_rules/earthbound_lores/index.md"
        : "knowledge/core_rules/06_demonic_powers.md",
    }),
  ]);
  return focusedSources.flat().filter((source, index, sources) =>
    sources.findIndex((candidate) => candidate.file === source.file && candidate.section === source.section) === index);
}

async function retrieveReapingSupport(query) {
  const file = "knowledge/core_rules/10_faith_thralls_and_rituals.md";
  const focusedQueries = [
    "Reaping Faith procedure demon Willpower mortal Willpower difficulty 7 resisted roll",
    "Reaping Faith yield default one Faith point two points personality beliefs history",
    "Reaping what counts as an attempt mortal must believe Revelation alone insufficient",
  ];
  const results = await Promise.all(focusedQueries.map((focusedQuery) => retrieveKnowledge(focusedQuery, {
    limit: 1,
    maxPerFile: 1,
    minimumScore: 0,
    filePrefix: file,
  })));
  return results.flat().filter((source, index, sources) =>
    sources.findIndex((candidate) => candidate.file === source.file && candidate.section === source.section) === index);
}

async function retrieveFaithSourceSupport(query) {
  const intents = faithSystemIntents(query);
  const file = "knowledge/core_rules/10_faith_thralls_and_rituals.md";
  const focusedQueries = [];
  if (intents.has("reaping") || intents.has("faith_gain")) {
    focusedQueries.push(
      "Reaping Faith procedure demon Willpower mortal Willpower difficulty 7 resisted roll",
      "Reaping Faith yield default one Faith point two points personality beliefs history",
      "Reaping what counts as an attempt mortal must believe Revelation alone insufficient",
    );
  }
  if (intents.has("pact") || intents.has("faith_gain")) {
    focusedQueries.push(
      "Offered Faith pact voluntary agreement bargain wish mortal spend one Faith point to seal",
      "Offered Faith timing once per day at dawn mortal source",
      "Pact offering diverted Faith potential half rounded up thrall gifts",
    );
  }
  if (intents.has("ravaging")) {
    focusedQueries.push(
      "Taking Too Much How the draw works reach out with will thrall source no roll",
      "Taking Too Much Bonus dice evocation roll permanent Faith rating",
      "Taking Too Much price thralls pay Willpower lethal damage aftermath",
    );
  }
  if (!focusedQueries.length) return [];
  const results = await Promise.all(focusedQueries.map((focusedQuery) => retrieveKnowledge(focusedQuery, {
    limit: 1,
    maxPerFile: 1,
    minimumScore: 0,
    filePrefix: file,
  })));
  return results.flat().filter((source, index, sources) =>
    sources.findIndex((candidate) => candidate.file === source.file && candidate.section === source.section) === index);
}

async function retrieveSummoningBindingSupport(query) {
  if (!/\b(?:summon(?:ing)?|summoned demon|binding a demon|bind(?:ing)? (?:a|the) demon|re-bind(?:ing)?)\b/i.test(String(query || ""))) return [];
  const file = "knowledge/core_rules/summoning_and_binding.md";
  const focusedQueries = [
    {
      section: "Find a suitable ritual",
      query: "Find a suitable summoning ritual extended Intelligence Occult difficulty 7 20 successes demon name House",
    },
    {
      section: "Perform the summoning",
      query: "Perform summoning Wits Occult difficulty 6 hours props circle failure botch success apocalyptic form",
    },
    {
      section: "Bind the summoned demon",
      query: "Bind demon contested Willpower Celestial Name True Name Faith Torment commands",
    },
    {
      section: "Re-binding",
      query: "Rebinding demon ritual Intelligence Occult difficulty 8 previous bindings successes botch",
    },
  ];
  const results = await Promise.all(focusedQueries.map(({ section, query: focusedQuery }) => retrieveKnowledge(focusedQuery, {
    limit: 1,
    maxPerFile: 1,
    minimumScore: 0,
    filePrefix: file,
    sectionIncludes: section,
  })));
  return results.flat().filter((source, index, sources) =>
    sources.findIndex((candidate) => candidate.file === source.file && candidate.section === source.section) === index);
}

async function retrieveApocalypticFormSupport(query, visage = "") {
  if (!isApocalypticFormQuery(query)) return [];
  const file = "knowledge/core_rules/06_demonic_powers.md";
  const focusedQueries = [
    {
      section: "The Apocalyptic Form",
      query: "The Apocalyptic Form activation Faith pool roll difficulty 6 spend one Faith automatic success failed botch duration scene declare powers before rolling",
    },
    {
      section: "Form powers and Torment thresholds",
      query: "Form powers and Torment thresholds permanent Torment low-Torment high-Torment powers borrowed power temporary Torment",
    },
  ];
  const queries = focusedQueries.map(({ section, query: focusedQuery }) => retrieveKnowledge(focusedQuery, {
    limit: 1,
    maxPerFile: 1,
    minimumScore: 0,
    filePrefix: file,
    sectionIncludes: section,
  }));
  const visageName = String(visage || "").trim();
  if (visageName) {
    queries.push(retrieveKnowledge(`${visageName} apocalyptic form Visage low-Torment high-Torment abilities powers appearance`, {
      limit: 1,
      maxPerFile: 1,
      minimumScore: 0,
      filePrefix: "knowledge/core_rules/lores/",
      sectionIncludes: "Apocalyptic Form",
    }));
  }
  const results = await Promise.all(queries);
  return results.flat().filter((source, index, sources) =>
    sources.findIndex((candidate) => candidate.file === source.file && candidate.section === source.section) === index);
}

async function retrieveFirearmAttackSupport(query) {
  if (!isFirearmAttackQuery(query)) return [];
  const focusedQueries = [
    { section: "Stage Two: Attack", query: "ranged guns Dexterity Firearms default difficulty" },
    { section: "Ranged Combat Maneuvers", query: "Firearms range point blank short range shooting" },
    { section: "Ranged Weapons", query: "gun pistol revolver rifle shotgun damage range rate clip" },
  ];
  if (/\b(head|forehead|called shot|targeting)\b/i.test(query)) {
    focusedQueries.push({ section: "General Maneuvers", query: "Targeting chart head forehead small target difficulty plus 2 damage plus 1" });
  }
  const results = await Promise.all(focusedQueries.map(({ section, query: focusedQuery }) => retrieveKnowledge(focusedQuery, {
    limit: 1,
    maxPerFile: 1,
    minimumScore: 0,
    filePrefix: "knowledge/core_rules/04_combat.md",
    sectionIncludes: section,
  })));
  return results.flat().filter((source, index, sources) =>
    sources.findIndex((candidate) => candidate.file === source.file && candidate.section === source.section) === index);
}

function resetIndexForTests() {
  indexPromise = null;
  embeddingIndexPromise = null;
  embeddingIndexReady = null;
  embeddingCacheLoadPromise = null;
}

function setEmbeddingGeneratorForTests(generator) {
  testEmbeddingGenerator = typeof generator === "function" ? generator : null;
  embeddingIndexPromise = null;
  embeddingIndexReady = null;
  embeddingCacheLoadPromise = null;
  retrievalStatus.semantic = testEmbeddingGenerator ? "test_encoder" : (semanticDisabled() ? "disabled_for_tests" : "not_loaded");
  retrievalStatus.error = null;
}

async function prepareSemanticIndex() {
  if (semanticDisabled() && !testEmbeddingGenerator) return null;
  const index = await knowledgeIndex();
  return semanticEmbeddingIndex(index, { wait: true });
}

function getRetrievalStatus() {
  return { ...retrievalStatus, model: EMBEDDING_MODEL_ID };
}

module.exports = {
  retrieveKnowledge,
  retrieveCharacterMeritFlawSupport,
  retrieveNamedLoreSupport,
  retrieveFaithSourceSupport,
  retrieveSummoningBindingSupport,
  retrieveApocalypticFormSupport,
  retrieveReapingSupport,
  retrieveFirearmAttackSupport,
  isFirearmAttackQuery,
  isApocalypticFormQuery,
  faithSystemIntents,
  resetIndexForTests,
  prepareSemanticIndex,
  setEmbeddingGeneratorForTests,
  getRetrievalStatus,
  isNamedLoreQuery,
  namedLoreFile,
};
