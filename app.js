const STORAGE_KEY = "demon-fallen-storyteller-ui";

const elements = {
  setupScreen: document.querySelector("#setupScreen"),
  chatScreen: document.querySelector("#chatScreen"),
  setupSteps: document.querySelector("#setupSteps"),
  campaignView: document.querySelector("#campaignView"),
  characterView: document.querySelector("#characterView"),
  campaignList: document.querySelector("#campaignList"),
  characterList: document.querySelector("#characterList"),
  characterSetupFeedback: document.querySelector("#characterSetupFeedback"),
  setupEyebrow: document.querySelector("#setupEyebrow"),
  setupTitle: document.querySelector("#setupTitle"),
  setupDescription: document.querySelector("#setupDescription"),
  createCampaignButton: document.querySelector("#createCampaignButton"),
  createCharacterButton: document.querySelector("#createCharacterButton"),
  backToCampaigns: document.querySelector("#backToCampaigns"),
  selectedCampaignName: document.querySelector("#selectedCampaignName"),
  campaignProgress: document.querySelector("#campaignProgress"),
  characterProgress: document.querySelector("#characterProgress"),
  topbarContext: document.querySelector("#topbarContext"),
  topbarName: document.querySelector("#topbarName"),
  topbarAction: document.querySelector("#topbarAction"),
  characterSheetButton: document.querySelector("#characterSheetButton"),
  characterLibraryButton: document.querySelector("#characterLibraryButton"),
  characterViewEyebrow: document.querySelector("#characterViewEyebrow"),
  characterSectionTitle: document.querySelector("#characterSectionTitle"),
  characterSectionCopy: document.querySelector("#characterSectionCopy"),
  llmSettingsButton: document.querySelector("#llmSettingsButton"),
  llmSettingsDialog: document.querySelector("#llmSettingsDialog"),
  llmProviderSelect: document.querySelector("#llmProviderSelect"),
  customProviderFields: document.querySelector("#customProviderFields"),
  azureResourceFields: document.querySelector("#azureResourceFields"),
  azureResourceName: document.querySelector("#azureResourceName"),
  azureEndpointType: document.querySelector("#azureEndpointType"),
  azureEndpointPreview: document.querySelector("#azureEndpointPreview"),
  customProviderBaseUrlLabel: document.querySelector("#customProviderBaseUrlLabel"),
  customProviderBaseUrl: document.querySelector("#customProviderBaseUrl"),
  customProviderBaseUrlHelp: document.querySelector("#customProviderBaseUrlHelp"),
  customChatPath: document.querySelector("#customChatPath"),
  customModelsPath: document.querySelector("#customModelsPath"),
  customAuthHeader: document.querySelector("#customAuthHeader"),
  customAuthPrefix: document.querySelector("#customAuthPrefix"),
  providerDisclosure: document.querySelector("#providerDisclosure"),
  openRouterApiKey: document.querySelector("#openRouterApiKey"),
  rememberApiKey: document.querySelector("#rememberApiKey"),
  revealApiKeyButton: document.querySelector("#revealApiKeyButton"),
  openRouterModelSelect: document.querySelector("#openRouterModelSelect"),
  customModelId: document.querySelector("#customModelId"),
  modelSelectionHelp: document.querySelector("#modelSelectionHelp"),
  loadModelsButton: document.querySelector("#loadModelsButton"),
  saveLlmSettingsButton: document.querySelector("#saveLlmSettingsButton"),
  clearApiKeyButton: document.querySelector("#clearApiKeyButton"),
  llmKeyStatus: document.querySelector("#llmKeyStatus"),
  llmKeyStatusText: document.querySelector("#llmKeyStatusText"),
  retrievalStatusText: document.querySelector("#retrievalStatusText"),
  llmSettingsFeedback: document.querySelector("#llmSettingsFeedback"),
  campaignDialog: document.querySelector("#campaignDialog"),
  campaignDialogTitle: document.querySelector("#campaignDialogTitle"),
  saveCampaignButton: document.querySelector("#saveCampaignButton"),
  lockedCampaignNameField: document.querySelector("#lockedCampaignNameField"),
  legacyCampaignNameField: document.querySelector("#legacyCampaignNameField"),
  legacyCampaignNameInput: document.querySelector("#legacyCampaignNameInput"),
  campaignNameDisplay: document.querySelector("#campaignNameDisplay"),
  campaignSettingInput: document.querySelector("#campaignSettingInput"),
  campaignSettingField: document.querySelector("#campaignSettingField"),
  campaignStartMonthInput: document.querySelector("#campaignStartMonthInput"),
  campaignStartMonthField: document.querySelector("#campaignStartMonthField"),
  campaignToneField: document.querySelector("#campaignToneField"),
  openWorldContinuityField: document.querySelector("#openWorldContinuityField"),
  campaignPremiseDisplay: document.querySelector("#campaignPremiseDisplay"),
  lockedCampaignPremiseField: document.querySelector("#lockedCampaignPremiseField"),
  legacyCampaignPremiseField: document.querySelector("#legacyCampaignPremiseField"),
  legacyCampaignPremiseInput: document.querySelector("#legacyCampaignPremiseInput"),
  campaignToneInput: document.querySelector("#campaignToneInput"),
  campaignHouseRulesInput: document.querySelector("#campaignHouseRulesInput"),
  campaignTypeDialog: document.querySelector("#campaignTypeDialog"),
  classicDialog: document.querySelector("#classicDialog"),
  classicCampaignList: document.querySelector("#classicCampaignList"),
  classicHouseRulesInput: document.querySelector("#classicHouseRulesInput"),
  classicFeedback: document.querySelector("#classicFeedback"),
  backToCampaignTypes: document.querySelector("#backToCampaignTypes"),
  openWorldDialog: document.querySelector("#openWorldDialog"),
  openWorldForm: document.querySelector("#openWorldForm"),
  openWorldHouseRulesInput: document.querySelector("#openWorldHouseRulesInput"),
  openWorldFeedback: document.querySelector("#openWorldFeedback"),
  beginOpenWorldButton: document.querySelector("#beginOpenWorldButton"),
  characterDialog: document.querySelector("#characterDialog"),
  characterForm: document.querySelector("#characterForm"),
  characterDialogTitle: document.querySelector("#characterDialogTitle"),
  saveCharacterButton: document.querySelector("#saveCharacterButton"),
  characterSheetFields: document.querySelector("#characterSheetFields"),
  importCharacterSheetButton: document.querySelector("#importCharacterSheetButton"),
  characterSheetFileInput: document.querySelector("#characterSheetFileInput"),
  confirmDialog: document.querySelector("#confirmDialog"),
  confirmTitle: document.querySelector("#confirmTitle"),
  confirmCopy: document.querySelector("#confirmCopy"),
  confirmDeleteButton: document.querySelector("#confirmDeleteButton"),
  turnIndicator: document.querySelector("#turnIndicator"),
  turnStatusLabel: document.querySelector("#turnStatusLabel"),
  sessionsButton: document.querySelector("#sessionsButton"),
  endChapterButton: document.querySelector("#endChapterButton"),
  combatButton: document.querySelector("#combatButton"),
  combatDialog: document.querySelector("#combatDialog"),
  combatSummary: document.querySelector("#combatSummary"),
  combatParticipantList: document.querySelector("#combatParticipantList"),
  memoryButton: document.querySelector("#memoryButton"),
  campaignBibleButton: document.querySelector("#campaignBibleButton"),
  npcButton: document.querySelector("#npcButton"),
  reviewButton: document.querySelector("#reviewButton"),
  reviewCount: document.querySelector("#reviewCount"),
  previewTools: document.querySelector("#previewTools"),
  chatTyping: document.querySelector("#chatTyping"),
  sessionsDialog: document.querySelector("#sessionsDialog"),
  sessionList: document.querySelector("#sessionList"),
  newSessionButton: document.querySelector("#newSessionButton"),
  memoryDialog: document.querySelector("#memoryDialog"),
  memoryForm: document.querySelector("#memoryForm"),
  sceneStateInput: document.querySelector("#sceneStateInput"),
  sceneSummaryInput: document.querySelector("#sceneSummaryInput"),
  sessionSummaryInput: document.querySelector("#sessionSummaryInput"),
  autoSummaryInput: document.querySelector("#autoSummaryInput"),
  archiveSceneButton: document.querySelector("#archiveSceneButton"),
  sceneMemoryList: document.querySelector("#sceneMemoryList"),
  campaignBibleDialog: document.querySelector("#campaignBibleDialog"),
  campaignBibleForm: document.querySelector("#campaignBibleForm"),
  campaignBibleSummaryInput: document.querySelector("#campaignBibleSummaryInput"),
  campaignBibleStoryInput: document.querySelector("#campaignBibleStoryInput"),
  campaignBibleFactsInput: document.querySelector("#campaignBibleFactsInput"),
  campaignBibleThreadsInput: document.querySelector("#campaignBibleThreadsInput"),
  campaignBibleWorldNotesInput: document.querySelector("#campaignBibleWorldNotesInput"),
  campaignEventList: document.querySelector("#campaignEventList"),
  campaignStoryStatus: document.querySelector("#campaignStoryStatus"),
  campaignStoryHistory: document.querySelector("#campaignStoryHistory"),
  exportCampaignButton: document.querySelector("#exportCampaignButton"),
  importCampaignButton: document.querySelector("#importCampaignButton"),
  campaignBackupFile: document.querySelector("#campaignBackupFile"),
  campaignBackupFeedback: document.querySelector("#campaignBackupFeedback"),
  sourceDialog: document.querySelector("#sourceDialog"),
  sourceList: document.querySelector("#sourceList"),
  reviewDialog: document.querySelector("#reviewDialog"),
  proposalList: document.querySelector("#proposalList"),
  saveReviewButton: document.querySelector("#saveReviewButton"),
  npcDialog: document.querySelector("#npcDialog"),
  npcList: document.querySelector("#npcList"),
  composer: document.querySelector("#composer"),
  input: document.querySelector("#messageInput"),
  feed: document.querySelector("#messageFeed"),
  welcome: document.querySelector("#welcome"),
  sendButton: document.querySelector("#sendButton"),
  characterCount: document.querySelector("#character-count"),
};

const previewMode = new URLSearchParams(window.location.search).has("ui-preview");
const CORE_RULEBOOK = "Demon: The Fallen Core Book";
const CITY_OF_ANGELS_CAMPAIGN = Object.freeze({ setting: "Los Angeles, City of Angels", devilNightYear: 2017, campaignYear: 2027 });
const CLASSIC_CAMPAIGN_SEEDS = [
  {
    id: "treasure-hunt",
    name: "The Treasure Hunt",
    description: "Follow a relic trail toward a hidden Catalina bastion as rival Fallen pursue their own goals.",
    tone: "Gothic occult adventure",
  },
  {
    id: "kingmaker",
    name: "Kingmaker",
    description: "Navigate Los Angeles’s rival courts and the question of who can rule without making things worse.",
    tone: "Political intrigue",
  },
  {
    id: "small-matter-of-rebellion",
    name: "A Small Matter of Rebellion",
    description: "Challenge or reform the Infernal Court amid factional disputes and hidden rival agendas.",
    tone: "Political drama",
  },
  {
    id: "blood-feud",
    name: "The Blood Feud",
    description: "Uncover who is using an old vendetta against Kishar and Ashur—and what they hope to gain.",
    tone: "Noir vendetta",
  },
  {
    id: "morningstar-mystery",
    name: "The Morningstar Mystery",
    description: "Investigate Lucifer’s manifestation while leaving its meaning and his fate open to play.",
    tone: "Gothic conspiracy mystery",
  },
];

function readSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      campaigns: Array.isArray(saved.campaigns) ? saved.campaigns : [],
      characters: Array.isArray(saved.characters) ? saved.characters : [],
      selectedCampaignId: saved.selectedCampaignId || null,
      selectedCharacterId: saved.selectedCharacterId || null,
    };
  } catch {
    return { campaigns: [], characters: [], selectedCampaignId: null, selectedCharacterId: null };
  }
}

const state = {
  ...readSavedState(),
  view: "campaigns",
  editingCampaignId: null,
  editingCharacterId: null,
  pendingDelete: null,
  startingCharacterId: null,
  characterLibraryReturnView: "campaigns",
};

state.campaigns.forEach((campaign) => {
  if (!campaign.type) campaign.type = "legacy";
  campaign.edition = CORE_RULEBOOK;
  if (campaign.type === "classic") {
    const seed = CLASSIC_CAMPAIGN_SEEDS.find((item) => item.id === campaign.seedId);
    if (seed) campaign.tone = seed.tone;
  }
  if (!campaign.startMonth && campaign.type !== "classic") campaign.startMonth = "2027-01";
  if (campaign.type === "classic" && !campaign.startMonth && campaign.campaignYear == null && campaign.dateUnresolved !== false) {
    campaign.dateUnresolved = true;
  }
  if (!campaign.houseRules) campaign.houseRules = "";
  if (!Array.isArray(campaign.sessions)) campaign.sessions = [];
  if (!Array.isArray(campaign.acceptedUpdates)) campaign.acceptedUpdates = [];
  if (!Array.isArray(campaign.reviewLog)) campaign.reviewLog = [];
  window.npcState.ensureNpcCollections(campaign);
  campaign.sessions.forEach((session) => {
    if (!Number.isInteger(session.stateVersion)) session.stateVersion = 0;
    if (!Array.isArray(session.messages)) session.messages = [];
    if (!Array.isArray(session.pendingUpdates)) session.pendingUpdates = [];
    if (!Array.isArray(session.sceneMemories)) session.sceneMemories = [];
    if (typeof session.sceneSummary !== "string") session.sceneSummary = "";
    if (typeof session.summaryManuallyEdited !== "boolean") session.summaryManuallyEdited = !!session.summary;
    if (!session.combat || typeof session.combat !== "object") session.combat = window.combatState.emptyCombatState();
    if (session.pendingRoll && !Array.isArray(session.pendingRoll.sourceRefs)) session.pendingRoll.sourceRefs = [];
  });
  if (!campaign.campaignBible || typeof campaign.campaignBible !== "object") {
    const establishedFacts = [];
    const seenFacts = new Set();
    campaign.sessions.forEach((session) => (session.establishedFacts || []).forEach((fact) => {
      const text = String(fact || "").trim();
      if (!text || seenFacts.has(text)) return;
      seenFacts.add(text);
      establishedFacts.push({ id: makeId(), text, sourceEventId: null, sourceSessionId: session.id, createdAt: Date.now(), imported: true });
    }));
    campaign.campaignBible = { summary: "", activeStorySummary: "", establishedFacts, worldNotes: "", persistentThreads: [] };
  } else {
    if (!Array.isArray(campaign.campaignBible.establishedFacts)) campaign.campaignBible.establishedFacts = [];
    if (!Array.isArray(campaign.campaignBible.persistentThreads)) campaign.campaignBible.persistentThreads = [];
    if (typeof campaign.campaignBible.summary !== "string") campaign.campaignBible.summary = "";
    if (typeof campaign.campaignBible.activeStorySummary !== "string") campaign.campaignBible.activeStorySummary = "";
    if (typeof campaign.campaignBible.worldNotes !== "string") campaign.campaignBible.worldNotes = "";
  }
  window.worldState.ensureWorldState(campaign);
  window.storyProgression.ensureCampaignStoryTracking(campaign, makeId, Date.now());
  if (!Array.isArray(campaign.eventLog)) {
    campaign.eventLog = [];
    campaign.sessions.forEach((session) => (session.messages || []).forEach((message, index) => {
      campaign.eventLog.push({
        id: `legacy-${message.id || `${session.id}-${index}`}`,
        occurredAt: message.createdAt || session.createdAt || 0,
        type: "legacy_transcript_reference",
        sessionId: session.id,
        turnId: null,
        details: { messageId: message.id || null, role: message.role || "system", messageType: message.type || "note" },
      });
    }));
    campaign.reviewLog.forEach((record, index) => campaign.eventLog.push({
      id: `legacy-review-${record.id || index}`,
      occurredAt: record.reviewedAt || campaign.createdAt || 0,
      type: "legacy_campaign_update_reviewed",
      sessionId: record.sessionId || null,
      turnId: null,
      details: { kind: record.kind || "memory", title: record.title || "Legacy update", decision: record.decision || "recorded" },
    }));
    campaign.npcUpdateHistory.forEach((record, index) => campaign.eventLog.push({
      id: `legacy-npc-${record.event_id || index}`,
      occurredAt: record.accepted_at || campaign.createdAt || 0,
      type: record.rolled_back_at ? "legacy_npc_update_rolled_back" : "legacy_npc_update_accepted",
      sessionId: null,
      turnId: null,
      details: { npcId: record.npc_id, title: record.title || "NPC update", updateType: record.update_type },
    }));
    campaign.eventLog.sort((left, right) => left.occurredAt - right.occurredAt);
  }
});
state.characters.forEach((character) => {
  character.sheet = window.characterSheet.normalizeCharacterSheet(character.sheet, character);
  const { identity, history, descriptions } = character.sheet;
  character.name = identity.fallenName || character.name || "Unnamed Fallen";
  character.celestialName = identity.fallenName;
  character.hostName = identity.hostName;
  character.house = identity.house;
  character.age = descriptions.hostAge;
  character.description = descriptions.hostAppearance;
  character.celestialDescription = character.sheet.apocalypticForm.lowTormentDescription;
  character.fallenBackstory = history.fallenBackstory;
  character.hostBackstory = history.hostBackstory;
  character.backstory = history.fallenBackstory;
});

function persist() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        campaigns: state.campaigns,
        characters: state.characters,
        selectedCampaignId: state.selectedCampaignId,
        selectedCharacterId: state.selectedCharacterId,
      }),
    );
    return true;
  } catch {
    // Keep the UI usable if browser storage is disabled or full.
    return false;
  }
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function formatCampaignMonth(value, dateUnresolved = false, campaignYear = null, monthUnresolved = false) {
  if (dateUnresolved) return "Date unresolved";
  if (/^\d{4}-\d{2}$/.test(value || "")) {
    const [year, month] = value.split("-").map(Number);
    return new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
  }
  if (Number.isInteger(campaignYear)) return monthUnresolved ? `${campaignYear} · month open` : String(campaignYear);
  return "January 2027";
}

function getCampaign(id = state.selectedCampaignId) {
  return state.campaigns.find((campaign) => campaign.id === id) || null;
}

function getCharacter(id = state.selectedCharacterId) {
  return state.characters.find((character) => character.id === id) || null;
}

function appendCampaignEvent(type, details = {}, campaign = getCampaign(), session = activeSession(campaign)) {
  if (!campaign) return null;
  campaign.eventLog ||= [];
  const event = {
    id: makeId(),
    occurredAt: Date.now(),
    type,
    sessionId: session?.id || null,
    turnId: details.turnId || session?.lastRequest?.requestId || null,
    details,
  };
  campaign.eventLog.push(event);
  return event;
}

function showView(view) {
  state.view = view;
  const isChat = view === "chat";
  const isCharacters = view === "characters";
  const isCharacterLibrary = view === "character-library";
  const isCharacterView = isCharacters || isCharacterLibrary;

  elements.setupScreen.hidden = isChat;
  elements.chatScreen.hidden = !isChat;
  elements.campaignView.hidden = isCharacterView;
  elements.characterView.hidden = !isCharacterView;
  elements.createCampaignButton.hidden = isCharacterView;
  elements.setupSteps.hidden = isCharacterLibrary;
  elements.characterSheetButton.hidden = !isChat || !getCharacter();
  elements.campaignProgress.classList.toggle("active", !isCharacterView);
  elements.campaignProgress.classList.toggle("complete", isCharacterView || isChat);
  elements.characterProgress.classList.toggle("active", isCharacterView || isChat);
  elements.topbarContext.querySelector(".chronicle-kicker").textContent = isChat ? "Chronicle" : "Setup";

  if (isChat) {
    elements.setupEyebrow.textContent = "Your chronicles";
    elements.setupTitle.textContent = "Choose a campaign";
    elements.setupDescription.textContent = "Create a chronicle or select one to continue. You can change its details at any time.";
    const campaign = getCampaign();
    const character = getCharacter();
    elements.topbarName.textContent = campaign && character
      ? `${campaign.name} · ${character.name}`
      : "Choose a campaign";
    elements.topbarAction.textContent = "Campaigns";
  } else if (isCharacters) {
    elements.setupEyebrow.textContent = "Your chronicle";
    elements.setupTitle.textContent = "Choose a character";
    elements.setupDescription.textContent = "Create a full character sheet or choose one you have already made. Mechanics and private sheet details stay in your hands.";
    const campaign = getCampaign();
    elements.topbarName.textContent = campaign?.name || "Choose a character";
    elements.topbarAction.textContent = "All campaigns";
  } else if (isCharacterLibrary) {
    elements.setupEyebrow.textContent = "Your collection";
    elements.setupTitle.textContent = "Character library";
    elements.setupDescription.textContent = "Create, edit, import, export, or delete character sheets at any time. Characters can be used in any campaign or kept independent.";
    elements.topbarName.textContent = "Character library";
    elements.topbarAction.textContent = "Campaigns";
  } else {
    elements.setupEyebrow.textContent = "Your chronicles";
    elements.setupTitle.textContent = "Choose a campaign";
    elements.setupDescription.textContent = "Create a chronicle or select one to continue. You can change its details at any time.";
    elements.topbarName.textContent = "Campaigns";
    elements.topbarAction.textContent = "New campaign";
  }
}

function renderCampaigns() {
  if (!state.campaigns.length) {
    const emptyCopy = state.characters.length
      ? `You have ${state.characters.length} saved character${state.characters.length === 1 ? "" : "s"}. They will be available to choose after you create a campaign.`
      : "Create your first chronicle. Choose a Classic Campaign framework or start an open-world chronicle in Los Angeles.";
    elements.campaignList.innerHTML = `
      <article class="empty-card">
        <span class="empty-card-mark" aria-hidden="true">✧</span>
        <h2>No campaigns yet</h2>
        <p>${escapeHtml(emptyCopy)}</p>
        <button class="primary-button" type="button" data-action="new-campaign"><span aria-hidden="true">+</span> Create campaign</button>
      </article>`;
    return;
  }

  elements.campaignList.innerHTML = state.campaigns.map((campaign) => {
    const kind = campaign.type === "classic" || campaign.type === "premade"
      ? "Classic Campaign"
      : campaign.type === "open-world" ? "Open World" : "Chronicle";
    const canEdit = campaign.type !== "premade" && campaign.type !== "classic";
    return `
      <article class="campaign-card">
        <div class="card-topline">
          <h2 class="card-title">${escapeHtml(campaign.name || "Awaiting Storyteller")}</h2>
          ${campaign.tone ? `<span class="card-tone">${escapeHtml(campaign.tone)}</span>` : ""}
        </div>
        <p class="card-kind">${escapeHtml(kind)} <span aria-hidden="true">·</span> ${escapeHtml(formatCampaignMonth(campaign.startMonth, campaign.dateUnresolved, campaign.campaignYear, campaign.monthUnresolved))}</p>
        <p class="card-meta">${escapeHtml(campaign.setting || "New York City")}</p>
        <p class="card-rules">Rules: ${escapeHtml(CORE_RULEBOOK)}</p>
        <p class="card-description">${escapeHtml(campaign.premise || "The Storyteller will shape this chronicle’s premise.")}</p>
        <div class="card-actions">
          <button class="primary-button" type="button" data-action="select-campaign" data-id="${escapeHtml(campaign.id)}">Select campaign</button>
          ${canEdit ? `<button class="card-action" type="button" data-action="edit-campaign" data-id="${escapeHtml(campaign.id)}">Edit</button>` : ""}
          <button class="card-action danger" type="button" data-action="delete-campaign" data-id="${escapeHtml(campaign.id)}">Delete</button>
        </div>
      </article>`;
  }).join("");
}

function renderCharacters() {
  const isCharacterLibrary = state.view === "character-library";
  const campaign = getCampaign();
  elements.characterViewEyebrow.textContent = isCharacterLibrary ? "Saved characters" : "Selected campaign";
  elements.selectedCampaignName.textContent = isCharacterLibrary ? "Character library" : campaign?.name || "Selected campaign";
  elements.characterSectionTitle.textContent = isCharacterLibrary ? "Your character sheets" : "Choose your character";
  elements.characterSectionCopy.textContent = isCharacterLibrary
    ? "Manage characters independently of campaigns. Editing a character updates the same sheet everywhere it is used."
    : "Create or choose a character first. The Storyteller will then shape the open-world plot and opening scene around them.";
  elements.backToCampaigns.textContent = isCharacterLibrary
    ? state.characterLibraryReturnView === "chat"
      ? "← Return to chronicle"
      : state.characterLibraryReturnView === "characters"
        ? "← Character selection"
        : "← All campaigns"
    : "← All campaigns";

  if (!state.characters.length) {
    elements.characterList.innerHTML = `
      <article class="empty-card">
        <span class="empty-card-mark" aria-hidden="true">✧</span>
        <h2>No characters yet</h2>
        <p>${isCharacterLibrary ? "Create a character sheet now, even before starting a campaign. Its mechanical details stay private from the Storyteller." : "Create a full character sheet and keep its mechanical details private from the Storyteller."}</p>
        <button class="primary-button" type="button" data-action="new-character"><span aria-hidden="true">+</span> New character sheet</button>
      </article>`;
    return;
  }

  elements.characterList.innerHTML = state.characters.map((character) => {
    const inThisCampaign = campaign?.characterId === character.id;
    const sheet = window.characterSheet.normalizeCharacterSheet(character.sheet, character);
    const detail = sheet.descriptions.hostAppearance
      || sheet.apocalypticForm.lowTormentDescription
      || sheet.apocalypticForm.highTormentDescription
      || sheet.history.fallenBackstory
      || sheet.history.hostBackstory
      || "No description added yet.";
    const assignedCampaigns = state.campaigns
      .filter((item) => item.characterId === character.id)
      .map((item) => item.name || "Untitled campaign");
    const identity = [
      sheet.identity.hostName ? `Host: ${sheet.identity.hostName}` : "",
      sheet.identity.house ? `House: ${sheet.identity.house}` : "",
      sheet.haven.name ? `Haven: ${sheet.haven.name}` : "",
      ...(isCharacterLibrary
        ? [assignedCampaigns.length
          ? `Campaigns: ${assignedCampaigns.join(", ")}`
          : "Not assigned to a campaign"]
        : []),
    ].filter(Boolean).join(" · ");
    return `
      <article class="character-card">
        <div class="card-topline">
          <h3 class="card-title">${escapeHtml(sheet.identity.fallenName || character.name)}</h3>
          ${sheet.descriptions.hostAge ? `<span class="card-age">Age ${escapeHtml(sheet.descriptions.hostAge)}</span>` : ""}
        </div>
        ${identity ? `<p class="card-meta character-identity">${escapeHtml(identity)}</p>` : ""}
        <p class="card-description">${escapeHtml(detail)}</p>
        <div class="card-actions">
          ${!isCharacterLibrary ? `<button class="primary-button" type="button" data-action="use-character" data-id="${escapeHtml(character.id)}" ${state.startingCharacterId ? "disabled" : ""}>${state.startingCharacterId === character.id ? "Preparing chronicle…" : inThisCampaign ? "Continue" : "Choose character"}</button>` : ""}
          <button class="card-action" type="button" data-action="edit-character" data-id="${escapeHtml(character.id)}">Open sheet</button>
          <button class="card-action" type="button" data-action="export-character" data-id="${escapeHtml(character.id)}">Export JSON</button>
          <button class="card-action danger" type="button" data-action="delete-character" data-id="${escapeHtml(character.id)}">Delete</button>
        </div>
      </article>`;
  }).join("");
}

function sheetField(path, label, value = "", options = {}) {
  const required = options.required ? " required" : "";
  const type = options.type || "text";
  const max = options.max == null ? "" : ` maxlength="${options.max}"`;
  const placeholder = options.placeholder ? ` placeholder="${escapeHtml(options.placeholder)}"` : "";
  const rows = options.rows || 3;
  const input = options.multiline
    ? `<textarea data-sheet-path="${escapeHtml(path)}" rows="${rows}"${placeholder}${max}${required}>${escapeHtml(value)}</textarea>`
    : `<input type="${type}" data-sheet-path="${escapeHtml(path)}" value="${escapeHtml(value)}"${placeholder}${type === "number" ? ` min="${options.min ?? 0}" max="${options.maxValue ?? 5}" step="1"` : ""}${max}${required} />`;
  return `<label class="sheet-field ${options.compact ? "sheet-field-compact" : ""}"><span>${escapeHtml(label)}${options.required ? ` <b class="required-mark">*</b>` : ""}</span>${input}</label>`;
}

function sheetSection(title, content, description = "") {
  return `<section class="sheet-section"><div class="sheet-section-heading"><h3>${escapeHtml(title)}</h3>${description ? `<p>${escapeHtml(description)}</p>` : ""}</div>${content}</section>`;
}

function renderNpcRelationshipFields(index, relationship = {}) {
  const path = `history.npcRelationships.${index}`;
  return `<article class="npc-relationship-card" data-npc-relationship>
    <div class="npc-relationship-heading"><h4>NPC ${index + 1}</h4><button class="card-action danger" type="button" data-action="remove-npc-relationship" aria-label="Remove NPC relationship ${index + 1}">Remove</button></div>
    <div class="sheet-form-grid">
      ${sheetField(`${path}.npcName`, "NPC Name", relationship.npcName || "", { max: 100, placeholder: "Name or identifying title" })}
      ${sheetField(`${path}.personality`, "Personality (How the Storyteller should roleplay them)", relationship.personality || "", { multiline: true, rows: 3, max: 2000, placeholder: "How do they speak, act, and respond?" })}
      ${sheetField(`${path}.relationship`, "Relationship with the Player Character", relationship.relationship || "", { multiline: true, rows: 3, max: 2000, placeholder: "Their connection to the character and why it matters" })}
    </div>
  </article>`;
}

function reindexNpcRelationshipFields(container) {
  container.querySelectorAll("[data-npc-relationship]").forEach((card, index) => {
    card.querySelector("h4").textContent = `NPC ${index + 1}`;
    const removeButton = card.querySelector('[data-action="remove-npc-relationship"]');
    removeButton.setAttribute("aria-label", `Remove NPC relationship ${index + 1}`);
    card.querySelectorAll("[data-sheet-path]").forEach((field) => {
      field.dataset.sheetPath = field.dataset.sheetPath.replace(/history\.npcRelationships\.\d+\./, `history.npcRelationships.${index}.`);
    });
  });
}

function renderCharacterSheetFields(sheet) {
  const layout = window.characterSheet;
  const identity = layout.IDENTITY_FIELDS.map(([key, label]) => sheetField(`identity.${key}`, label, sheet.identity[key], {
    required: key === "fallenName",
    max: key === "fallenName" || key === "hostName" ? 100 : 160,
  })).join("");
  function ratedTrait(path, specialtyPath, label, dots, specialty) {
    return `<div class="sheet-trait-with-specialty">${sheetField(path, label, dots, { type: "number", compact: true })}${sheetField(specialtyPath, "Specialty", specialty, { max: 160, placeholder: "Optional specialty" })}</div>`;
  }
  const attributes = Object.entries(layout.ATTRIBUTE_GROUPS).map(([group, traits]) => `
    <div class="sheet-trait-group"><h4>${escapeHtml(group)}</h4>${traits.map((trait) => ratedTrait(`attributes.${trait}`, `attributeSpecialties.${trait}`, trait, sheet.attributes[trait], sheet.attributeSpecialties[trait])).join("")}</div>`).join("");
  const abilities = Object.entries(layout.ABILITY_GROUPS).map(([group, traits]) => `
    <div class="sheet-trait-group"><h4>${escapeHtml(group)}</h4>${traits.map((trait) => ratedTrait(`abilities.${group}.${trait}`, `abilitySpecialties.${group}.${trait}`, trait, sheet.abilities[group][trait], sheet.abilitySpecialties[group][trait])).join("")}</div>`).join("");

  function namedRows(path, title, rows, fields) {
    const headers = fields.map((field) => `<span>${escapeHtml(field.label)}</span>`).join("");
    const body = rows.map((row, rowIndex) => `<div class="sheet-row sheet-row-${fields.length}">${fields.map((field) => {
      const fieldPath = `${path}.${rowIndex}.${field.key}`;
      return field.type === "number"
        ? `<label class="sheet-row-number"><span class="visually-hidden">${escapeHtml(field.label)} ${rowIndex + 1}</span><input type="number" min="0" max="${field.max || 5}" step="1" data-sheet-path="${escapeHtml(fieldPath)}" value="${escapeHtml(row[field.key])}" /></label>`
        : `<label><span class="visually-hidden">${escapeHtml(title)} ${rowIndex + 1} · ${escapeHtml(field.label)}</span><input type="text" maxlength="${field.maxLength || 240}" data-sheet-path="${escapeHtml(fieldPath)}" value="${escapeHtml(row[field.key])}" placeholder="${escapeHtml(field.placeholder || field.label)}" /></label>`;
    }).join("")}</div>`).join("");
    return `<div class="sheet-table-group"><h4>${escapeHtml(title)}</h4><div class="sheet-table-head sheet-row-${fields.length}">${headers}</div>${body}</div>`;
  }

  const rowFields = [
    { key: "name", label: "Name" },
    { key: "dots", label: "Dots", type: "number" },
  ];
  const damageSymbols = { "": "", bashing: "/", lethal: "X", aggravated: "*" };
  const advantages = [
    namedRows("backgrounds", "Backgrounds", sheet.backgrounds, rowFields),
    namedRows("lore", "Lore", sheet.lore, rowFields),
    namedRows("otherTraits", "Other Traits", sheet.otherTraits, rowFields),
    `<div class="sheet-trait-group"><h4>Virtues</h4>${Object.entries(sheet.virtues).map(([trait, value]) => sheetField(`virtues.${trait}`, trait, value, { type: "number", compact: true })).join("")}</div>`,
    `<div class="sheet-trait-group"><h4>Faith</h4>${sheetField("faith.permanent", "Permanent", sheet.faith.permanent, { type: "number", maxValue: 10, compact: true })}${sheetField("faith.temporary", "Temporary", sheet.faith.temporary, { type: "number", maxValue: 10, compact: true })}</div>`,
    `<div class="sheet-trait-group"><h4>Torment</h4>${sheetField("torment.permanent", "Permanent", sheet.torment.permanent, { type: "number", maxValue: 10, compact: true })}${sheetField("torment.temporary", "Temporary", sheet.torment.temporary, { type: "number", maxValue: 10, compact: true })}</div>`,
    `<div class="sheet-trait-group"><h4>Willpower</h4>${sheetField("willpower.permanent", "Permanent", sheet.willpower.permanent, { type: "number", maxValue: 10, compact: true })}${sheetField("willpower.temporary", "Temporary", sheet.willpower.temporary, { type: "number", maxValue: 10, compact: true })}${sheetField("experience", "Experience", sheet.experience, { type: "number", maxValue: 9999, compact: true })}</div>`,
    `<div class="sheet-trait-group sheet-health-group"><h4>Health</h4><div class="sheet-health-legend"><span><b>/</b> Bashing</span><span><b>X</b> Lethal</span><span><b>*</b> Aggravated</span><span>Click a box to cycle damage type.</span></div><div class="sheet-health-list">${layout.HEALTH_LEVELS.map((level) => {
      const damage = sheet.health[level] || "";
      const symbol = damageSymbols[damage] || "";
      const label = `${level}: ${damage || "no damage"}. Click to cycle through bashing, lethal, aggravated, and empty.`;
      return `<div class="sheet-health-row"><span>${escapeHtml(level)}</span><button type="button" class="health-box ${damage ? `damage-${damage}` : ""}" data-sheet-path="health.${escapeHtml(level)}" data-health-mark data-damage-type="${escapeHtml(damage)}" aria-label="${escapeHtml(label)}" aria-pressed="${damage ? "true" : "false"}" title="${escapeHtml(label)}">${escapeHtml(symbol)}</button></div>`;
    }).join("")}</div></div>`,
  ].join("");
  const meritsAndFlaws = [
    namedRows("merits", "Merits", sheet.merits, [
      { key: "name", label: "Merit" }, { key: "type", label: "Type" }, { key: "cost", label: "Cost", maxLength: 40 },
    ]),
    namedRows("flaws", "Flaws", sheet.flaws, [
      { key: "name", label: "Flaw" }, { key: "type", label: "Type" }, { key: "cost", label: "Cost", maxLength: 40 },
    ]),
  ].join("");
  const apocalyptic = [
    `<div class="sheet-trait-group"><h4>Low Torment Abilities</h4>${sheet.apocalypticForm.lowTormentAbilities.map((value, index) => sheetField(`apocalypticForm.lowTormentAbilities.${index}`, `Ability ${index + 1}`, value, { max: 240 })).join("")}</div>`,
    `<div class="sheet-trait-group"><h4>High Torment Abilities</h4>${sheet.apocalypticForm.highTormentAbilities.map((value, index) => sheetField(`apocalypticForm.highTormentAbilities.${index}`, `Ability ${index + 1}`, value, { max: 240 })).join("")}</div>`,
    sheetField("apocalypticForm.lowTormentDescription", "Low Torment Apocalyptic Form Description", sheet.apocalypticForm.lowTormentDescription, { multiline: true, rows: 4, max: 2000 }),
    sheetField("apocalypticForm.highTormentDescription", "High Torment Apocalyptic Form Description", sheet.apocalypticForm.highTormentDescription, { multiline: true, rows: 4, max: 2000 }),
  ].join("");
  const rituals = sheet.rituals.map((value, index) => sheetField(`rituals.${index}`, `Ritual ${index + 1}`, value, { max: 240 })).join("");
  const additionalLore = namedRows("additionalLorePaths", "Additional Lore Paths", sheet.additionalLorePaths, rowFields);
  const relicsAndPacts = [
    namedRows("relics", "Relics", sheet.relics, [
      { key: "name", label: "Name" }, { key: "type", label: "Type" }, { key: "activationCost", label: "Activation Cost", maxLength: 60 },
    ]),
    namedRows("pacts", "Pacts", sheet.pacts, [
      { key: "name", label: "Name" }, { key: "gifts", label: "Gifts" }, { key: "offeredFaith", label: "Offered Faith", maxLength: 60 },
    ]),
  ].join("");
  const expandedBackgrounds = Object.entries(sheet.expandedBackgrounds).map(([group, rows]) => `
    <div class="sheet-trait-group"><h4>${escapeHtml(group)}</h4>${rows.map((value, index) => sheetField(`expandedBackgrounds.${group}.${index}`, `${group} ${index + 1}`, value, { max: 240 })).join("")}</div>`).join("");
  const possessions = Object.entries(sheet.possessions).map(([group, rows]) => `
    <div class="sheet-trait-group"><h4>${escapeHtml(group === "gearCarried" ? "Gear (Carried)" : group === "equipmentOwned" ? "Equipment (Owned)" : "Misc.")}</h4>${rows.map((value, index) => sheetField(`possessions.${group}.${index}`, `Item ${index + 1}`, value, { max: 240 })).join("")}</div>`).join("");
  const bastions = namedRows("bastions", "Bastions", sheet.bastions, [
    { key: "location", label: "Location" }, { key: "description", label: "Description", maxLength: 500 },
  ]);
  const combat = namedRows("combat", "Combat", sheet.combat, [
    { key: "weaponAttack", label: "Weapon / Attack" }, { key: "damage", label: "Damage", maxLength: 60 },
    { key: "range", label: "Range", maxLength: 60 }, { key: "rate", label: "Rate", maxLength: 40 },
    { key: "clip", label: "Clip", maxLength: 40 }, { key: "conceal", label: "Conceal", maxLength: 60 },
    { key: "armor", label: "Armor", maxLength: 60 },
  ]);
  const characterDescriptions = [
    sheetField("descriptions.hostAge", "Host Age", sheet.descriptions.hostAge, { max: 40 }),
    sheetField("descriptions.hostAppearance", "Host Appearance", sheet.descriptions.hostAppearance, { multiline: true, rows: 4, max: 2000 }),
  ].join("");
  const npcRelationships = `<div class="npc-relationships-list" data-npc-relationships>${sheet.history.npcRelationships.map((relationship, index) => renderNpcRelationshipFields(index, relationship)).join("")}</div>
    <button class="secondary-button npc-relationship-add" type="button" data-action="add-npc-relationship">Add NPC relationship</button>`;

  return [
    sheetSection("Identity", `<div class="sheet-form-grid">${identity}</div>`),
    sheetSection("Attributes", `<div class="sheet-column-grid">${attributes}</div>`, "Enter current dots from 0 to 5; Attributes default to one dot."),
    sheetSection("Abilities", `<div class="sheet-column-grid">${abilities}</div>`, "Talents, Skills, and Knowledges are recorded separately."),
    sheetSection("Advantages", `<div class="sheet-column-grid">${advantages}</div>`),
    sheetSection("Merits & Flaws", `<div class="sheet-column-grid">${meritsAndFlaws}</div>`),
    sheetSection("Apocalyptic Form", `<div class="sheet-column-grid">${apocalyptic}</div>`),
    sheetSection("Rituals & Additional Lore Paths", `<div class="sheet-column-grid"><div class="sheet-trait-group"><h4>Rituals</h4>${rituals}</div>${additionalLore}</div>`),
    sheetSection("Relics & Pacts", `<div class="sheet-column-grid">${relicsAndPacts}</div>`),
    sheetSection("Expanded Backgrounds", `<div class="sheet-column-grid">${expandedBackgrounds}</div>`),
    sheetSection("Possessions", `<div class="sheet-column-grid">${possessions}</div>`),
    sheetSection("Bastions", bastions),
    sheetSection("Combat", combat),
    sheetSection("History", `<div class="sheet-form-grid">${sheetField("history.fallenBackstory", "Fallen Backstory", sheet.history.fallenBackstory, { multiline: true, rows: 7, max: 12000 })}${sheetField("history.hostBackstory", "Host Backstory", sheet.history.hostBackstory, { multiline: true, rows: 7, max: 12000 })}</div>`),
    sheetSection("NPC Relationships", npcRelationships, "Backstory NPCs the Storyteller should portray, such as family, former allies, or a supernatural master."),
    sheetSection("Character Descriptions", `<div class="sheet-form-grid">${characterDescriptions}</div>`),
    sheetSection("Haven", `<div class="sheet-form-grid">${sheetField("haven.name", "Haven", sheet.haven.name, { max: 180 })}${sheetField("haven.description", "Description", sheet.haven.description, { multiline: true, rows: 3, max: 1200 })}</div>`, "Where the character resides and details about their personal refuge."),
  ].join("");
}

function setSheetPath(target, path, value) {
  const parts = path.split(".");
  let current = target;
  parts.forEach((part, index) => {
    const last = index === parts.length - 1;
    const nextIsIndex = /^\d+$/.test(parts[index + 1] || "");
    if (last) current[part] = value;
    else {
      current[part] ||= nextIsIndex ? [] : {};
      current = current[part];
    }
  });
}

function readCharacterSheetForm() {
  const source = {};
  elements.characterSheetFields.querySelectorAll("[data-sheet-path]").forEach((field) => {
    const value = field.hasAttribute("data-health-mark") ? field.dataset.damageType || ""
      : field.type === "checkbox" ? field.checked
      : field.type === "number" ? Number(field.value || 0)
        : field.value;
    setSheetPath(source, field.dataset.sheetPath, value);
  });
  return window.characterSheet.normalizeCharacterSheet(source);
}

function activeSession(campaign = getCampaign()) {
  if (!campaign || !Array.isArray(campaign.sessions)) return null;
  return campaign.sessions.find((session) => session.id === campaign.activeSessionId) || null;
}

function campaignOpeningScene(campaign) {
  if (typeof campaign?.openingScene === "string" && campaign.openingScene.trim()) return campaign.openingScene.trim();
  const worldNotes = String(campaign?.campaignBible?.worldNotes || "");
  const legacyOpening = worldNotes.match(/(?:^|\n\n)Opening situation:\s*([\s\S]*?)(?=\n\n(?:Retrieved sourcebook grounding:|$))/i)?.[1]?.trim();
  return legacyOpening || "";
}

function seedOpeningScene(campaign, session) {
  if (!campaign || !["classic", "open-world"].includes(campaign.type) || !session || session.messages?.length) return false;
  const alreadyPresented = (campaign.sessions || []).some((other) => other.id !== session.id && (other.messages || []).length > 0);
  if (alreadyPresented) return false;
  const openingScene = campaignOpeningScene(campaign);
  if (!openingScene) return false;
  session.sceneState = campaign.openingSituation || openingScene;
  const message = createMessage("storyteller", "narration", openingScene, {
    openingScene: true,
    sources: normalizeSources(campaign.openingSceneSources || []),
  });
  session.messages.push(message);
  appendCampaignEvent(campaign.type === "classic" ? "classic_opening_scene_started" : "open_world_opening_scene_started", {
    messageId: message.id,
    seedId: campaign.seedId || null,
  }, campaign, session);
  return true;
}

function createSession(campaign, characterId) {
  campaign.sessions ||= [];
  const activeStory = window.storyProgression.ensureCampaignStoryTracking(campaign, makeId, Date.now());
  const session = {
    id: makeId(),
    name: `Session ${campaign.sessions.length + 1}`,
    characterId,
    storyId: activeStory?.id || null,
    createdAt: Date.now(),
    messages: [],
    turnStatus: "awaiting_player_action",
    stateVersion: 0,
    pendingRoll: null,
    combat: window.combatState.emptyCombatState(),
    pendingUpdates: [],
    sceneState: "",
    sceneSummary: "",
    summary: "",
    summaryManuallyEdited: false,
    sceneMemories: [],
    lastRequest: null,
    error: null,
  };
  campaign.sessions.unshift(session);
  campaign.activeSessionId = session.id;
  appendCampaignEvent("session_created", { characterId, name: session.name }, campaign, session);
  seedOpeningScene(campaign, session);
  return session;
}

function getOrCreateSession(campaign, characterId) {
  campaign.sessions ||= [];
  let session = activeSession(campaign);
  if (!session || session.characterId !== characterId) {
    session = campaign.sessions.find((item) => item.characterId === characterId) || null;
  }
  if (!session) session = createSession(campaign, characterId);
  campaign.activeSessionId = session.id;
  return session;
}

function recoverInterruptedSession(session) {
  if (session?.turnStatus !== "processing") return;
  session.turnStatus = "error";
  session.error = "The app left this turn before a response arrived. Your transcript is saved; retry when the Storyteller service is available.";
}

function formatDate(timestamp) {
  if (!timestamp) return "New session";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(timestamp));
}

function statusText(status) {
  return ({
    awaiting_player_action: "Ready for your action",
    awaiting_roll_result: "Waiting for your roll result",
    awaiting_clarification: "Storyteller needs clarification",
    processing: "Storyteller is responding",
    error: "Turn needs attention",
  })[status] || "Ready for your action";
}

function setSessionStatus(status, error = null) {
  const session = activeSession();
  if (!session) return;
  session.turnStatus = status;
  session.error = error;
  persist();
  renderChat();
}

function createMessage(role, type, text, extra = {}) {
  return { id: makeId(), role, type, text, createdAt: Date.now(), ...extra };
}

function playerVisibleSources(sources) {
  return (Array.isArray(sources) ? sources : []).filter((source) => source?.information_scope !== "storyteller_only"
    && !String(source?.file || "").startsWith("knowledge/npcs/")
    && !String(source?.content_type || "").includes("npc_profile")
    && !String(source?.content_type || "").includes("npc_template"));
}

function renderMessage(message, feed) {
  // NPC mechanical rolls remain in private campaign event data for resolution, never the player-facing transcript.
  if (message.type === "npc_roll_result") return;
  const row = document.createElement("article");
  row.className = `message-row ${message.role === "player" ? "player" : message.role === "storyteller" ? "storyteller" : "system-row"}`;

  if (message.type === "roll_request") {
    const currentRoll = activeSession()?.pendingRoll;
    const isCancelled = !!message.cancelled;
    const isPending = !!currentRoll && currentRoll.rollId === (message.rollId || message.id) && !message.resolved && !isCancelled;
    row.classList.add("roll-row");
    const emblem = document.createElement("span");
    emblem.className = "message-emblem storyteller-emblem";
    emblem.setAttribute("aria-hidden", "true");
    emblem.textContent = "ST";

    const content = document.createElement("div");
    content.className = "message-content roll-content";
    const speaker = document.createElement("span");
    speaker.className = "message-speaker";
    speaker.textContent = "Manual roll requested";
    const card = document.createElement("section");
    card.className = "roll-card";
    card.innerHTML = `
      <div class="roll-card-heading"><div><span class="roll-kicker">Your dice, your call</span><h3>Roll details</h3></div><span class="roll-pending-badge ${isPending ? "" : isCancelled ? "cancelled" : "resolved"}">${isPending ? "Pending" : isCancelled ? "Cancelled" : "Resolved"}</span></div>
      <div class="roll-facts">
        ${message.pool ? `<div><span>Pool</span><strong>${escapeHtml(message.pool)}</strong></div>` : ""}
        ${message.attribute ? `<div><span>Attribute</span><strong>${escapeHtml(message.attribute)}</strong></div>` : ""}
        ${message.ability ? `<div><span>Ability</span><strong>${escapeHtml(message.ability)}</strong></div>` : ""}
        ${message.difficulty !== undefined && message.difficulty !== null ? `<div><span>Difficulty</span><strong>${escapeHtml(message.difficulty)}</strong></div>` : ""}
      </div>
      ${message.reason ? `<p class="roll-reason">${escapeHtml(message.reason)}</p>` : ""}
      ${message.modifiers?.length ? `<ul class="roll-modifiers">${message.modifiers.map((modifier) => `<li>${escapeHtml(typeof modifier === "string" ? modifier : modifier.description || JSON.stringify(modifier))}</li>`).join("")}</ul>` : ""}
      <form class="roll-result-form" data-roll-id="${escapeHtml(message.rollId || message.id)}">
        <label for="roll-result-${escapeHtml(message.id)}">${message.roll_type === "initiative" ? "Your initiative total" : "Your reported result"}</label>
        <div class="roll-result-row"><input id="roll-result-${escapeHtml(message.id)}" name="result" type="text" maxlength="160" placeholder="${message.roll_type === "initiative" ? "e.g. 14" : "e.g. 2 successes, failure"}" required ${!isPending || currentRoll?.submittedResult ? "disabled" : ""} /><button class="primary-button" type="submit" ${!isPending || currentRoll?.submittedResult ? "disabled" : ""}>Submit result</button></div>
        <small>${message.roll_type === "initiative" ? "Roll one d10 and add your Dexterity + Wits initiative rating. Enter the total." : "Report your own result. If there are no net successes, include the dice faces so the Storyteller can distinguish a failure from a botch. The Storyteller will not roll for you."}</small>
      </form>
      ${isPending && !currentRoll?.submittedResult ? `<button class="card-action cancel-roll-button" type="button" data-action="cancel-roll-request">Cancel this roll request</button>` : ""}
      ${playerVisibleSources(message.sources).length ? `<button class="source-trigger" type="button" data-action="show-sources" data-message-id="${escapeHtml(message.id)}">Rule sources · ${playerVisibleSources(message.sources).length}</button>` : ""}`;
    content.append(speaker, card);
    row.append(emblem, content);
    feed.append(row);
    if (currentRoll?.submittedResult && isPending) {
      const result = document.createElement("p");
      result.className = "roll-submitted-note";
      result.textContent = `Player-reported result: ${activeSession().pendingRoll.submittedResult}`;
      card.append(result);
      if (activeSession().lastRequest && activeSession().turnStatus !== "processing") {
        const retry = document.createElement("button");
        retry.className = "small-primary roll-retry-button";
        retry.type = "button";
        retry.dataset.action = "retry-turn";
        retry.textContent = "Retry interpretation";
        card.append(retry);
      }
      if (activeSession().turnStatus === "error") {
        const abandon = document.createElement("button");
        abandon.className = "card-action danger cancel-roll-button";
        abandon.type = "button";
        abandon.dataset.action = "abandon-roll-resolution";
        abandon.textContent = "Abandon result and continue";
        card.append(abandon);
      }
    }
    return;
  }

  if (message.role === "system") {
    row.classList.add("system-row");
    const note = document.createElement("p");
    note.className = `system-bubble ${message.type === "error" ? "system-error" : ""}`;
    note.textContent = message.text;
    row.append(note);
    feed.append(row);
    return;
  }

  const emblem = document.createElement("span");
  emblem.className = "message-emblem";
  emblem.setAttribute("aria-hidden", "true");
  emblem.textContent = message.role === "player" ? "YOU" : "ST";

  const content = document.createElement("div");
  content.className = "message-content";
  const speaker = document.createElement("span");
  speaker.className = "message-speaker";
  speaker.textContent = message.role === "player"
    ? (message.type === "roll_result" ? "Your roll result" : "You")
    : message.type === "npc_roll_result" ? "Storyteller · NPC roll" : "Storyteller";
  const text = document.createElement("p");
  text.className = "message-text";
  text.textContent = message.text || "";
  content.append(speaker, text);

  if (playerVisibleSources(message.sources).length) {
    const visibleSources = playerVisibleSources(message.sources);
    const sourcesButton = document.createElement("button");
    sourcesButton.className = "source-trigger";
    sourcesButton.type = "button";
    sourcesButton.dataset.action = "show-sources";
    sourcesButton.dataset.messageId = message.id;
    sourcesButton.textContent = `Sources · ${visibleSources.length}`;
    content.append(sourcesButton);
  }

  row.append(emblem, content);
  feed.append(row);
}

function renderError(session, feed) {
  if (!session.error) return;
  const panel = document.createElement("section");
  panel.className = "turn-error-panel";
  panel.setAttribute("role", "alert");
  const recoveryHint = session.pendingRoll
    ? session.pendingRoll.submittedResult
      ? "Retry its interpretation, or abandon this unresolved result to continue without applying an outcome."
      : "Submit or cancel the pending roll before continuing."
    : "You can retry or dismiss this turn, or send a new action to continue.";
  panel.innerHTML = `
    <div class="error-mark" aria-hidden="true">!</div>
    <div class="error-copy"><strong>Turn not completed</strong><p>${escapeHtml(session.error)} ${escapeHtml(recoveryHint)}</p></div>
    <div class="error-actions">${session.lastRequest ? `<button class="card-action" type="button" data-action="dismiss-error">Dismiss</button><button class="small-primary" type="button" data-action="retry-turn">Retry</button>${session.pendingRoll?.submittedResult ? `<button class="card-action danger" type="button" data-action="abandon-roll-resolution">Abandon roll</button>` : ""}` : `<button class="small-primary" type="button" data-action="dismiss-error">Dismiss</button>`}</div>`;
  feed.append(panel);
}

function updateChatControls(session) {
  const status = session?.turnStatus || "awaiting_player_action";
  elements.turnStatusLabel.textContent = statusText(status);
  elements.turnIndicator.dataset.status = status;
  elements.chatTyping.hidden = status !== "processing";
  const locked = status === "processing" || status === "awaiting_roll_result" || (status === "error" && !!session?.pendingRoll);
  const chapterAward = session?.chapterAward;
  elements.input.disabled = locked || !!chapterAward;
  elements.sendButton.disabled = locked || !!chapterAward || elements.input.value.trim().length === 0;
  elements.input.placeholder = chapterAward ? "Chapter complete — start a new session to continue…" : status === "awaiting_clarification"
    ? "Answer the Storyteller’s question…"
    : "Describe what you do…";
  elements.reviewButton.hidden = !session?.pendingUpdates?.length;
  elements.reviewCount.textContent = String(session?.pendingUpdates?.length || 0);
  elements.previewTools.hidden = !previewMode;
  elements.sessionsButton.textContent = session?.name ? `Sessions · ${session.name}` : "Sessions";
  const canEndChapter = !!session && !chapterAward && !session.pendingRoll && session.combat?.status !== "active"
    && status === "awaiting_player_action" && (session.messages || []).some((message) => message.role === "player" && message.type === "action");
  elements.endChapterButton.disabled = !canEndChapter;
  elements.endChapterButton.textContent = chapterAward ? `Chapter complete · +${chapterAward.points} XP` : "End Chapter · Award XP";
  elements.endChapterButton.title = canEndChapter || chapterAward ? "" : "Play at least one action, resolve pending rolls, and end combat before completing a chapter.";
  const combat = session?.combat || window.combatState.emptyCombatState();
  elements.combatButton.textContent = combat.status === "active" ? `Combat · Round ${combat.round}`
    : combat.status === "ended" ? "Combat · ended" : "Combat · inactive";
  elements.combatButton.dataset.status = combat.status;
}

function renderCombatTracker() {
  const session = activeSession();
  const combat = session?.combat || window.combatState.emptyCombatState();
  if (combat.status === "active") {
    elements.combatSummary.textContent = `Active encounter · Round ${combat.round}${combat.objective ? ` · Objective: ${combat.objective}` : ""}. NPC mechanics here are private and are not included in the conversation.`;
  } else if (combat.status === "ended") {
    const reason = combat.end_reason ? combat.end_reason.replaceAll("_", " ") : "resolved";
    const settled = combat.settled === true ? "settled" : "unresolved";
    elements.combatSummary.textContent = `Encounter ended · ${reason} · ${settled}${combat.outcome ? ` · ${combat.outcome}` : ""}. Recorded NPC resources are preserved; ending combat does not restore them.`;
  } else {
    elements.combatSummary.textContent = "No active encounter. Combat mode starts automatically when turn-by-turn hostilities begin; an ambush is resolved as its own opening procedure first.";
  }

  const participants = Array.isArray(combat.participants) ? combat.participants.slice() : [];
  const playerInitiative = Number.isInteger(combat.player_initiative_total) ? `Initiative total: ${combat.player_initiative_total}`
    : session?.pendingRoll?.roll_type === "initiative" ? "Your initiative roll is pending"
      : "Your initiative has not been recorded";
  const orderedParticipants = participants.map((participant) => ({ ...participant, isPlayer: false }));
  if (combat.status !== "inactive") orderedParticipants.push({
    participant_id: "player-character",
    isPlayer: true,
    name: "Your character",
    initiative_total: combat.player_initiative_total ?? null,
    initiative_rating: null,
  });
  orderedParticipants.sort((left, right) => (right.initiative_total ?? -1000) - (left.initiative_total ?? -1000)
    || (right.initiative_rating ?? -1000) - (left.initiative_rating ?? -1000));

  const roster = orderedParticipants.map((participant) => {
    if (participant.isPlayer) {
      return `<article class="combat-participant-card player-combat-participant"><div class="combat-participant-heading"><div><span class="eyebrow">Player character</span><h3>Your character</h3></div><span class="combat-state-badge">${escapeHtml(playerInitiative)}</span></div></article>`;
    }
    const health = (participant.health_marks || []).map((mark, index) => ({
      level: window.characterSheet.HEALTH_LEVELS[index] || `Level ${index + 1}`,
      mark,
    }));
    const traits = (participant.traits || []).map((trait) => `${trait.name} ${trait.rating}`).join(" · ");
    const resources = [
      participant.faith_current != null || participant.faith_max != null ? `Faith ${participant.faith_current ?? "?"}/${participant.faith_max ?? "?"}` : "Faith unknown",
      participant.willpower_current != null || participant.willpower_max != null ? `Willpower ${participant.willpower_current ?? "?"}/${participant.willpower_max ?? "?"}` : "Willpower unknown",
      ...(participant.ammunition || []).map((item) => `${item.weapon} ammo ${item.current}/${item.max}`),
    ];
    return `<article class="combat-participant-card">
      <div class="combat-participant-heading"><div><span class="eyebrow">NPC · ${escapeHtml(participant.side || "opponent")}</span><h3>${escapeHtml(participant.name)}</h3></div><span class="combat-state-badge">${escapeHtml(participant.status || "active")}</span></div>
      <div class="combat-private-grid">
        <section><strong>Initiative</strong><span>${participant.initiative_total == null ? "Not rolled" : `${escapeHtml(participant.initiative_total)} total`} ${participant.initiative_rating == null ? "" : `· rating ${escapeHtml(participant.initiative_rating)}`}</span></section>
        <section><strong>Traits</strong><span>${traits ? escapeHtml(traits) : "Not recorded"}</span></section>
        <section><strong>Resources</strong><span>${escapeHtml(resources.join(" · "))}</span></section>
        <section class="combat-health-track"><strong>Health</strong><span>${health.map((item) => `${escapeHtml(item.level)}: ${item.mark === "none" ? "—" : escapeHtml(item.mark)}`).join(" · ") || "Not recorded"}</span></section>
        ${participant.conditions?.length ? `<section><strong>Conditions</strong><span>${participant.conditions.map(escapeHtml).join(" · ")}</span></section>` : ""}
        ${participant.position ? `<section><strong>Position</strong><span>${escapeHtml(participant.position)}</span></section>` : ""}
        ${participant.base_profile_ref ? `<section><strong>Mechanical source</strong><span>${escapeHtml(participant.base_profile_ref)}</span></section>` : ""}
      </div>
    </article>`;
  }).join("");
  elements.combatParticipantList.innerHTML = combat.status === "inactive"
    ? `<p class="empty-proposals">No combatants are being tracked.</p>`
    : `${roster || `<p class="empty-proposals">No combatants recorded yet.</p>`}`;
}

function openCombatDialog() {
  renderCombatTracker();
  elements.combatDialog.showModal();
}

function renderChat() {
  const session = activeSession();
  if (!session) return;
  elements.feed.replaceChildren();
  if (!session.messages?.length) {
    elements.welcome.hidden = false;
    elements.feed.append(elements.welcome);
  } else {
    elements.welcome.hidden = true;
    session.messages.forEach((message) => renderMessage(message, elements.feed));
  }
  renderError(session, elements.feed);
  updateChatControls(session);
  renderCombatTracker();
  elements.feed.scrollTop = elements.feed.scrollHeight;
}

function render() {
  renderCampaigns();
  renderCharacters();
  showView(state.view);
  if (state.view === "chat") renderChat();
}

function openCampaignCreation() {
  elements.campaignTypeDialog.showModal();
}

function renderClassicCampaigns() {
  elements.classicCampaignList.innerHTML = CLASSIC_CAMPAIGN_SEEDS.map((seed) => `
    <article class="campaign-card classic-seed-card">
      <div class="card-topline"><h3 class="card-title">${escapeHtml(seed.name)}</h3><span class="card-tone">${escapeHtml(seed.tone)}</span></div>
      <p class="card-kind">City of Angels sourcebook seed</p>
      <p class="card-meta">Los Angeles · Devil’s Night 2017 · campaign year 2027</p>
      <p class="card-rules">Rules: ${CORE_RULEBOOK}</p>
      <p class="card-description">${escapeHtml(seed.description)}</p>
      <div class="card-actions"><button class="primary-button" type="button" data-action="use-classic-seed" data-id="${escapeHtml(seed.id)}">Generate this campaign</button></div>
    </article>`).join("");
}

function addCampaign(campaign) {
  const createdCampaign = {
    id: makeId(),
    characterId: null,
    createdAt: Date.now(),
    sessions: [],
    acceptedUpdates: [],
    reviewLog: [],
    npcOverlays: [],
    npcUpdateHistory: [],
    campaignBible: { summary: "", establishedFacts: [], worldNotes: "", worldState: [], persistentThreads: [] },
    eventLog: [],
    edition: CORE_RULEBOOK,
    ...campaign,
  };
  window.storyProgression.ensureCampaignStoryTracking(createdCampaign, makeId, Date.now());
  state.campaigns.unshift(createdCampaign);
  appendCampaignEvent("campaign_created", { name: createdCampaign.name || "Untitled campaign", campaignType: createdCampaign.type || "legacy" }, createdCampaign, null);
  persist();
  render();
}

function chooseCampaignType(type) {
  elements.campaignTypeDialog.close();
  if (type === "classic") {
    renderClassicCampaigns();
    elements.classicHouseRulesInput.value = "";
    elements.classicFeedback.textContent = "";
    elements.classicFeedback.hidden = true;
    elements.classicDialog.showModal();
    return;
  }
  if (type === "open-world") {
    elements.openWorldForm.reset();
    elements.openWorldHouseRulesInput.value = "";
    elements.openWorldFeedback.textContent = "";
    elements.openWorldFeedback.hidden = true;
    elements.openWorldDialog.showModal();
  }
}

async function createClassicCampaign(id, button) {
  const seed = CLASSIC_CAMPAIGN_SEEDS.find((item) => item.id === id);
  if (!seed || button?.disabled) return;
  elements.classicCampaignList.querySelectorAll("button").forEach((item) => { item.disabled = true; });
  elements.classicFeedback.hidden = false;
  elements.classicFeedback.classList.remove("error");
  elements.classicFeedback.textContent = "Retrieving City of Angels source notes and preparing the chronicle’s first scene…";
  try {
    await requireCurrentBackend();
    const houseRules = elements.classicHouseRulesInput.value.trim();
    const generated = await window.storytellerClient.generateClassicCampaign({ seedId: seed.id, houseRules });
    if (!generated?.name?.trim() || !generated?.premise?.trim() || !generated?.primaryPlot?.trim()
      || !generated?.openingSituation?.trim() || !generated?.openingScene?.trim()
      || !Array.isArray(generated.initialThreads) || generated.initialThreads.length !== 3) {
      throw new Error("The Storyteller returned an incomplete classic campaign. Try again.");
    }
    const sourceNotes = (Array.isArray(generated.sources) ? generated.sources : []).map((source) => {
      const location = [source.section, source.page ? `PDF p. ${source.page}` : ""].filter(Boolean).join(", ");
      return `- ${source.title || source.file}${location ? ` — ${location}` : ""} [${source.information_scope || "sourcebook"}]`;
    }).join("\n");
    const worldNotes = [
      `Classic campaign seed: ${generated.seedTitle || seed.name}.`,
      `Explicit campaign continuity overlay: Devil’s Night occurred in ${generated.devilNightYear || 2017}; play begins in ${generated.campaignYear || 2027}, roughly a decade later. The sourcebook’s reusable early-2000s notes are not being rewritten.`,
      generated.startMonth
        ? `Campaign month: ${generated.startMonth}.`
        : `Campaign year: ${generated.campaignYear || 2027}; exact month remains open until established in play.`,
      "Lucifer’s present whereabouts, intentions, and fate remain unresolved unless the campaign deliberately establishes an answer.",
      "The generated primary plot and opening situation are campaign-specific Storyteller scaffolding, not reusable world canon or predetermined outcomes.",
      `Primary plot framework: ${generated.primaryPlot.trim()}`,
      `Opening situation: ${generated.openingSituation.trim()}`,
      `Opening scene prepared for the first session: ${generated.openingScene.trim()}`,
      sourceNotes ? `Retrieved sourcebook grounding:\n${sourceNotes}` : "Retrieved sourcebook grounding: City of Angels knowledge base.",
    ].join("\n\n");
    elements.classicDialog.close();
    addCampaign({
      type: "classic",
      name: generated.name.trim(),
      premise: generated.premise.trim(),
      openingSituation: generated.openingSituation.trim(),
      openingScene: generated.openingScene.trim(),
      openingSceneSources: Array.isArray(generated.sources) ? generated.sources : [],
      setting: "Los Angeles, City of Angels",
      startMonth: generated.startMonth || "",
      campaignYear: generated.campaignYear || 2027,
      devilNightYear: generated.devilNightYear || 2017,
      dateUnresolved: false,
      monthUnresolved: !generated.startMonth,
      seedId: generated.seedId || seed.id,
      seedTitle: generated.seedTitle || seed.name,
      tone: generated.tone || seed.tone,
      houseRules,
      edition: CORE_RULEBOOK,
      campaignBible: {
        summary: generated.premise.trim(),
        establishedFacts: [],
        worldNotes,
        persistentThreads: generated.initialThreads.map((thread) => thread.trim()),
      },
    });
  } catch (error) {
    elements.classicFeedback.classList.add("error");
    elements.classicFeedback.textContent = error.message;
  } finally {
    elements.classicCampaignList.querySelectorAll("button").forEach((item) => { item.disabled = false; });
  }
}

function applyOpenWorldFramework(campaign, generated) {
  const sourceNotes = (Array.isArray(generated.sources) ? generated.sources : []).map((source) => {
    const location = [source.section, source.page ? `PDF p. ${source.page}` : ""].filter(Boolean).join(", ");
    return `- ${source.title || source.file}${location ? ` — ${location}` : ""} [${source.information_scope || "sourcebook"}]`;
  }).join("\n");
  campaign.name = generated.name.trim();
  campaign.premise = generated.premise.trim();
  campaign.openingSituation = generated.openingSituation.trim();
  campaign.openingScene = generated.openingScene.trim();
  campaign.openingSceneSources = Array.isArray(generated.sources) ? generated.sources : [];
  campaign.openWorldInitialized = true;
  campaign.campaignBible ||= { summary: "", establishedFacts: [], worldNotes: "", persistentThreads: [] };
  campaign.campaignBible.summary = campaign.premise;
  campaign.campaignBible.worldNotes = [
    `Open-world City of Angels continuity: Devil’s Night and its riots occurred in ${generated.devilNightYear || CITY_OF_ANGELS_CAMPAIGN.devilNightYear}; play begins in ${generated.campaignYear || CITY_OF_ANGELS_CAMPAIGN.campaignYear}.`,
    "The exact starting month remains open until established in play.",
    "Use the City of Angels sourcebook baseline. Its early-2000s civic, media, and technology details are historical setting material, not current real-world facts.",
    "Lucifer’s present whereabouts, intentions, and fate remain unresolved unless deliberately established in play.",
    "The open plot framework is Storyteller scaffolding for evolving directions, not a mandatory quest, fixed story arc, or predetermined ending. Character-backstory hooks are optional leads, not obligations.",
    `Open plot framework: ${generated.primaryPlot.trim()}`,
    `Opening situation: ${generated.openingSituation.trim()}`,
    `Opening scene prepared for the first session: ${generated.openingScene.trim()}`,
    sourceNotes ? `Retrieved City of Angels sources:\n${sourceNotes}` : "Retrieved City of Angels sources were used to ground this chronicle.",
  ].join("\n\n");
  campaign.campaignBible.persistentThreads = generated.initialThreads.map((thread) => thread.trim());
  appendCampaignEvent("open_world_framework_generated", {
    name: campaign.name,
    characterId: campaign.characterId || null,
    initialThreadCount: campaign.campaignBible.persistentThreads.length,
  }, campaign, null);
}

function createOpenWorldCampaign(event) {
  event.preventDefault();
  const houseRules = elements.openWorldHouseRulesInput.value.trim();
  elements.openWorldDialog.close();
  addCampaign({
    type: "open-world",
    worldPreset: "city-of-angels-2027",
    name: "Open World Chronicle",
    premise: "The Storyteller will shape this chronicle after you finish and choose a character sheet.",
    setting: CITY_OF_ANGELS_CAMPAIGN.setting,
    startMonth: "",
    campaignYear: CITY_OF_ANGELS_CAMPAIGN.campaignYear,
    devilNightYear: CITY_OF_ANGELS_CAMPAIGN.devilNightYear,
    dateUnresolved: false,
    monthUnresolved: true,
    tone: "",
    houseRules,
    edition: CORE_RULEBOOK,
    openWorldInitialized: false,
    campaignBible: {
      summary: "",
      establishedFacts: [],
      worldNotes: [
        `Open-world City of Angels continuity: Devil’s Night and its riots occurred in ${CITY_OF_ANGELS_CAMPAIGN.devilNightYear}; play begins in ${CITY_OF_ANGELS_CAMPAIGN.campaignYear}.`,
        "The exact starting month remains open until established in play.",
        "Use the City of Angels sourcebook baseline. Its early-2000s civic, media, and technology details are historical setting material, not current real-world facts.",
        "Lucifer’s present whereabouts, intentions, and fate remain unresolved unless deliberately established in play.",
        "Open-world plot and opening-scene generation waits until a completed character sheet is selected.",
      ].join("\n\n"),
      persistentThreads: [],
    },
  });
}

function openCampaignDialog(id) {
  const campaign = state.campaigns.find((item) => item.id === id);
  if (!campaign || campaign.type === "premade" || campaign.type === "classic") return;
  state.editingCampaignId = id;
  const isLegacy = campaign.type === "legacy";
  const isFixedOpenWorld = campaign.type === "open-world" && campaign.worldPreset === "city-of-angels-2027";
  elements.campaignDialogTitle.textContent = isLegacy ? "Campaign details" : "Edit open world";
  elements.lockedCampaignNameField.hidden = isLegacy;
  elements.legacyCampaignNameField.hidden = !isLegacy;
  elements.lockedCampaignPremiseField.hidden = isLegacy;
  elements.legacyCampaignPremiseField.hidden = !isLegacy;
  elements.campaignSettingField.hidden = isFixedOpenWorld;
  elements.campaignStartMonthField.hidden = isFixedOpenWorld;
  elements.campaignToneField.hidden = isFixedOpenWorld;
  elements.openWorldContinuityField.hidden = !isFixedOpenWorld;
  elements.campaignNameDisplay.textContent = campaign.name || "Awaiting Storyteller";
  elements.campaignPremiseDisplay.textContent = campaign.premise || "The Storyteller will develop the premise.";
  elements.legacyCampaignNameInput.value = campaign.name || "";
  elements.legacyCampaignPremiseInput.value = campaign.premise || "";
  elements.campaignSettingInput.value = campaign.setting || "New York City";
  elements.campaignStartMonthInput.value = campaign.startMonth || "2027-01";
  elements.campaignToneInput.value = campaign.tone || "Gothic horror";
  elements.campaignHouseRulesInput.value = campaign.houseRules || "";
  elements.campaignDialog.showModal();
}

function saveCampaignSettings() {
  const campaign = getCampaign(state.editingCampaignId);
  if (!campaign || campaign.type === "premade" || campaign.type === "classic") return;
  const isFixedOpenWorld = campaign.type === "open-world" && campaign.worldPreset === "city-of-angels-2027";
  const before = {
    name: campaign.name || "",
    premise: campaign.premise || "",
    setting: campaign.setting || "",
    startMonth: campaign.startMonth || "",
    tone: campaign.tone || "",
    houseRules: campaign.houseRules || "",
  };
  if (campaign.type === "legacy") {
    const name = elements.legacyCampaignNameInput.value.trim();
    if (!name) {
      elements.legacyCampaignNameInput.focus();
      return;
    }
    campaign.name = name;
    campaign.premise = elements.legacyCampaignPremiseInput.value.trim();
  }
  if (isFixedOpenWorld) {
    campaign.setting = CITY_OF_ANGELS_CAMPAIGN.setting;
    campaign.startMonth = "";
    campaign.campaignYear = CITY_OF_ANGELS_CAMPAIGN.campaignYear;
    campaign.devilNightYear = CITY_OF_ANGELS_CAMPAIGN.devilNightYear;
    campaign.dateUnresolved = false;
    campaign.monthUnresolved = true;
    campaign.tone = "";
  } else {
    campaign.setting = elements.campaignSettingInput.value.trim() || "New York City";
    campaign.startMonth = elements.campaignStartMonthInput.value || "2027-01";
    campaign.tone = elements.campaignToneInput.value;
  }
  campaign.houseRules = elements.campaignHouseRulesInput.value.trim();
  appendCampaignEvent("campaign_settings_edited", {
    before,
    after: {
      name: campaign.name || "",
      premise: campaign.premise || "",
      setting: campaign.setting || "",
      startMonth: campaign.startMonth || "",
      tone: campaign.tone || "",
      houseRules: campaign.houseRules || "",
    },
  }, campaign, activeSession(campaign));
  elements.campaignDialog.close();
  persist();
  render();
}

function openCharacterDialog(id = null) {
  state.editingCharacterId = id;
  const character = id ? state.characters.find((item) => item.id === id) : null;
  elements.characterForm.reset();
  const sheet = window.characterSheet.normalizeCharacterSheet(character?.sheet, character || {});
  elements.characterSheetFields.innerHTML = renderCharacterSheetFields(sheet);
  elements.characterDialogTitle.textContent = character ? "Edit character sheet" : "New character sheet";
  elements.saveCharacterButton.textContent = character ? "Save sheet" : "Create character sheet";
  elements.characterDialog.showModal();
  elements.characterSheetFields.querySelector('[data-sheet-path="identity.fallenName"]')?.focus();
}

function exportCharacterSheet(character) {
  try {
    const bundle = window.characterSheet.makeSheetBackup(character);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const safeName = bundle.sheet.identity.fallenName.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-|-$/g, "") || "character-sheet";
    anchor.href = url;
    anchor.download = `${safeName}-character-sheet.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    window.alert(error.message || "The character sheet could not be exported.");
  }
}

async function importCharacterSheet(file) {
  if (!file) return;
  try {
    const bundle = JSON.parse(await file.text());
    const sheet = window.characterSheet.restoreSheetBackup(bundle);
    const name = sheet.identity.fallenName.trim();
    state.characters.unshift({
      id: makeId(),
      name,
      celestialName: name,
      hostName: sheet.identity.hostName,
      house: sheet.identity.house,
      age: sheet.descriptions.hostAge,
      description: sheet.descriptions.hostAppearance,
      celestialDescription: sheet.apocalypticForm.lowTormentDescription,
      fallenBackstory: sheet.history.fallenBackstory,
      hostBackstory: sheet.history.hostBackstory,
      backstory: sheet.history.fallenBackstory,
      sheet,
      createdAt: Date.now(),
    });
    persist();
    render();
  } catch (error) {
    window.alert(error.message || "The character sheet could not be imported.");
  } finally {
    elements.characterSheetFileInput.value = "";
  }
}

function confirmDelete(kind, id) {
  const item = kind === "campaign"
    ? state.campaigns.find((campaign) => campaign.id === id)
    : state.characters.find((character) => character.id === id);
  if (!item) return;

  state.pendingDelete = { kind, id };
  elements.confirmTitle.textContent = `Delete ${kind}?`;
  elements.confirmCopy.textContent = kind === "campaign"
    ? `“${item.name}” and its campaign assignment will be removed from this browser. This cannot be undone.`
    : `“${item.name}” will be removed from this browser and unassigned from any campaigns. This cannot be undone.`;
  elements.confirmDialog.showModal();
}

function selectCampaign(id) {
  const campaign = getCampaign(id);
  if (!campaign) return;
  state.selectedCampaignId = campaign.id;
  state.selectedCharacterId = null;
  state.view = "characters";
  elements.characterSetupFeedback.hidden = true;
  elements.characterSetupFeedback.classList.remove("error");
  elements.characterSetupFeedback.textContent = "";
  persist();
  render();
}

function openWorldCharacterContext(character) {
  const sheet = window.characterSheet.normalizeCharacterSheet(character.sheet, character);
  return {
    fallen_name: sheet.identity.fallenName,
    host_name: sheet.identity.hostName,
    host_age: sheet.descriptions.hostAge,
    fallen_backstory: sheet.history.fallenBackstory,
    host_backstory: sheet.history.hostBackstory,
    host_physical_description: sheet.descriptions.hostAppearance,
    npc_relationships: sheet.history.npcRelationships
      .filter((relationship) => relationship.npcName.trim() || relationship.personality.trim() || relationship.relationship.trim())
      .map((relationship) => ({
        npc_name: relationship.npcName.trim(),
        personality: relationship.personality.trim(),
        relationship_with_player_character: relationship.relationship.trim(),
      })),
  };
}

async function useCharacter(id) {
  const campaign = getCampaign();
  const character = getCharacter(id);
  if (!campaign || !character || state.startingCharacterId) return;

  const shouldGenerateOpenWorld = campaign.type === "open-world"
    && campaign.openWorldInitialized !== true
    && !String(campaign.openingScene || "").trim();
  if (shouldGenerateOpenWorld) {
    state.startingCharacterId = character.id;
    elements.characterSetupFeedback.hidden = false;
    elements.characterSetupFeedback.classList.remove("error");
    elements.characterSetupFeedback.textContent = "The Storyteller is reading your character’s backstory and preparing an optional plot hook and opening scene…";
    renderCharacters();
    try {
      await requireCurrentBackend();
      const generated = await window.storytellerClient.generateOpenWorldCampaign({
        houseRules: campaign.houseRules || "",
        character: openWorldCharacterContext(character),
      });
      if (!generated?.name?.trim() || !generated?.premise?.trim() || !generated?.primaryPlot?.trim()
        || !generated?.openingSituation?.trim() || !generated?.openingScene?.trim()
        || !Array.isArray(generated.initialThreads) || generated.initialThreads.length !== 3) {
        throw new Error("The Storyteller returned an incomplete open-world campaign framework. Try again.");
      }
      campaign.characterId = character.id;
      applyOpenWorldFramework(campaign, generated);
    } catch (error) {
      state.startingCharacterId = null;
      elements.characterSetupFeedback.classList.add("error");
      elements.characterSetupFeedback.textContent = `${error.message} Your character sheet is saved; choose it again to retry.`;
      renderCharacters();
      return;
    }
  } else if (campaign.type === "open-world" && !campaign.openWorldInitialized) {
    // Older saved open-world campaigns may already have a generated opening scene.
    campaign.openWorldInitialized = true;
  }

  const session = getOrCreateSession(campaign, character.id);
  recoverInterruptedSession(session);
  seedOpeningScene(campaign, session);
  campaign.characterId = character.id;
  state.selectedCharacterId = character.id;
  state.view = "chat";
  state.startingCharacterId = null;
  elements.characterSetupFeedback.hidden = true;
  persist();
  render();
}

function renderSessions() {
  const campaign = getCampaign();
  if (!campaign) return;
  campaign.sessions ||= [];
  const sessions = campaign.sessions;
  if (!sessions.length) {
    elements.sessionList.innerHTML = `<div class="empty-session">No saved sessions for this campaign yet.</div>`;
    return;
  }
  elements.sessionList.innerHTML = sessions.map((session) => {
    const character = getCharacter(session.characterId);
    const current = session.id === campaign.activeSessionId;
    const preview = session.summary || session.sceneState || `${session.messages?.length || 0} conversation messages`;
    const chapterProgress = session.chapterAward ? `Chapter complete · +${session.chapterAward.points} XP` : "Chapter open · XP pending";
    return `<article class="session-card ${current ? "current" : ""}">
      <div class="session-card-info"><div class="session-card-titleline"><h3>${escapeHtml(session.name || "Untitled session")}</h3>${current ? `<span class="session-current-badge">Current</span>` : ""}</div>
      <p>${escapeHtml(character?.name || "Character not found")} <span aria-hidden="true">·</span> ${escapeHtml(formatDate(session.createdAt))} <span aria-hidden="true">·</span> ${escapeHtml(chapterProgress)}</p>
      <small>${escapeHtml(preview)}</small></div>
      <button class="small-primary" type="button" data-action="resume-session" data-id="${escapeHtml(session.id)}">${current ? "Open" : "Resume"}</button>
    </article>`;
  }).join("");
}

function resumeSession(sessionId) {
  const campaign = getCampaign();
  const session = campaign?.sessions?.find((item) => item.id === sessionId);
  if (!campaign || !session || !getCharacter(session.characterId)) return;
  recoverInterruptedSession(session);
  campaign.activeSessionId = session.id;
  campaign.characterId = session.characterId;
  state.selectedCampaignId = campaign.id;
  state.selectedCharacterId = session.characterId;
  state.view = "chat";
  elements.sessionsDialog.close();
  appendCampaignEvent("session_resumed", { name: session.name }, campaign, session);
  persist();
  render();
}

function beginNewSession() {
  const campaign = getCampaign();
  const character = getCharacter();
  if (!campaign || !character) return;
  const session = createSession(campaign, character.id);
  campaign.characterId = character.id;
  state.selectedCharacterId = character.id;
  state.view = "chat";
  elements.sessionsDialog.close();
  persist();
  render();
}

function buildTurnContext(request) {
  const campaign = getCampaign();
  const character = getCharacter();
  const session = activeSession();
  return {
    ...request,
    campaign: campaign ? {
      id: campaign.id,
      name: campaign.name,
      setting: campaign.setting,
      premise: campaign.premise,
      tone: campaign.tone,
      campaign_year: campaign.campaignYear ?? null,
      devil_night_year: campaign.devilNightYear ?? null,
      month_unresolved: campaign.monthUnresolved ?? null,
      edition: CORE_RULEBOOK,
      house_rules: campaign.houseRules || "",
      campaign_bible: {
        summary: campaign.campaignBible?.summary || "",
        active_story: (() => {
          const story = campaign.campaignBible?.storyHistory?.find((item) => item.id === campaign.campaignBible.activeStoryId && item.status === "active");
          return story ? { id: story.id, title: story.title, summary: story.summary } : null;
        })(),
      established_facts: (campaign.campaignBible?.establishedFacts || []).slice(-80).map((fact) => typeof fact === "string" ? fact : fact.text).filter(Boolean),
        world_notes: campaign.campaignBible?.worldNotes || "",
        world_state: window.worldState.ensureWorldState(campaign).map((entry) => ({
          id: entry.id,
          kind: entry.kind,
          name: entry.name,
          aim: entry.aim,
          state: entry.state,
          location: entry.location,
          visibility: entry.visibility,
          trigger: entry.trigger,
        })),
        persistent_threads: (campaign.campaignBible?.persistentThreads || []).slice(-40).map((thread) => typeof thread === "string" ? thread : thread.text).filter(Boolean),
      },
      npc_overlays: (campaign.npcOverlays || []).slice(-40).map((overlay) => ({
        npc_id: overlay.npc_id,
        name: overlay.name,
        is_campaign_created: !!overlay.is_campaign_created,
        base_profile_ref: overlay.base_profile_ref || null,
        public_description: overlay.public_description || "",
        current_motivation: overlay.current_motivation || null,
        current_attitude: overlay.current_attitude || null,
        npc_knowledge: (overlay.npc_knowledge || []).slice(-20),
        player_discoveries: (overlay.player_discoveries || []).slice(-20),
        conditions: (overlay.conditions || []).slice(-10),
        relationships: (overlay.relationships || []).slice(-20),
        developments: (overlay.developments || []).slice(-20),
        stat_overrides: overlay.stat_overrides || {},
        combat_state: overlay.combat_state || null,
      })),
    } : null,
    character: character ? window.characterSheet.makeStorytellerCharacterContext(character) : null,
    session: session ? {
      id: session.id,
      chapter_awarded: !!session.chapterAward,
      chapter_participated: (session.messages || []).some((message) => message.role === "player" && message.type === "action"),
      scene_state: session.sceneState,
      scene_summary: session.sceneSummary || "",
      summary: session.summary,
      retrieved_memories: window.campaignMemory.retrieveRelevantMemories(
        campaign.sessions,
        [request.text, session.sceneState, session.summary, ...(session.messages || []).slice(-4).map((message) => message.text)].filter(Boolean).join("\n"),
        {
          limit: 3,
          items: [
            ...(campaign.campaignBible?.establishedFacts || []).map((fact) => ({
              id: typeof fact === "string" ? null : fact.id,
              title: "Chronicle fact",
              kind: "chronicle_fact",
              text: typeof fact === "string" ? fact : fact.text,
              createdAt: typeof fact === "string" ? null : fact.createdAt,
              sessionId: typeof fact === "string" ? null : fact.sourceSessionId,
            })),
            ...(campaign.campaignBible?.persistentThreads || []).map((thread) => ({
              id: typeof thread === "string" ? null : thread.id,
              title: "Persistent chronicle thread",
              kind: "chronicle_thread",
              text: typeof thread === "string" ? thread : thread.text,
              createdAt: typeof thread === "string" ? null : thread.createdAt,
              sessionId: typeof thread === "string" ? null : thread.sourceSessionId,
            })),
          ],
        },
      ),
      established_facts: session.establishedFacts || [],
      unresolved_threads: session.unresolvedThreads || [],
      turn_status: request.session?.turn_status || session.turnStatus,
      pending_roll: session.pendingRoll ? {
        rollId: session.pendingRoll.rollId,
        actor: session.pendingRoll.actor || "player",
        roll_type: session.pendingRoll.roll_type || "dice_pool",
        pool: session.pendingRoll.pool,
        attribute: session.pendingRoll.attribute,
        ability: session.pendingRoll.ability,
        difficulty: session.pendingRoll.difficulty,
        initiative_rating: session.pendingRoll.initiative_rating ?? null,
        reason: session.pendingRoll.reason,
        submittedResult: session.pendingRoll.submittedResult || null,
      } : null,
      recent_messages: (session.messages || []).slice(-12).map(({ role, type, text }) => ({ role, type, text })),
      combat: session.combat || window.combatState.emptyCombatState(),
    } : null,
  };
}

function setOperationalError(message) {
  const session = activeSession();
  if (!session) return;
  session.turnStatus = "error";
  session.error = message;
  appendCampaignEvent("storyteller_turn_failed", { error: message, requestId: session.lastRequest?.requestId || null }, getCampaign(), session);
  persist();
  renderChat();
}

async function dispatchTurn(request) {
  const session = activeSession();
  if (!session) return;
  const enrichedRequest = buildTurnContext({ ...request, requestId: request.requestId || makeId(), sessionId: session.id });
  session.lastRequest = enrichedRequest;
  session.turnStatus = "processing";
  session.error = null;
  appendCampaignEvent("storyteller_turn_submitted", { requestId: enrichedRequest.requestId, turnType: enrichedRequest.type }, getCampaign(), session);
  persist();
  renderChat();

  if (window.storytellerClient && typeof window.storytellerClient.sendTurn === "function") {
    try {
      await requireCurrentBackend();
      const response = await window.storytellerClient.sendTurn(enrichedRequest);
      if (response) handleStorytellerResponse(response, session.id, enrichedRequest.requestId);
    } catch (error) {
      setOperationalError(error?.message || "The Storyteller could not complete this turn. Your action is saved.");
    }
    return;
  }

  const eventName = request.type === "roll_result" ? "storyteller:roll-result" : "storyteller:message";
  const accepted = window.dispatchEvent(new CustomEvent(eventName, {
    detail: enrichedRequest,
    cancelable: true,
  }));
  if (accepted && session.turnStatus === "processing") {
    setOperationalError("No Storyteller service is connected yet. Your action is saved. Connect the backend to receive a response, or open UI preview mode to explore the chat states.");
  }
}

function normalizeSources(sources) {
  if (!Array.isArray(sources)) return [];
  return sources.map((source) => typeof source === "string"
    ? { title: source, file: "", section: "", page: "", excerpt: "" }
    : {
      title: source.title || source.file || source.filename || source.name || "Untitled source",
      file: source.file || source.filename || "",
      section: source.section || source.chapter || "",
      page: source.page || source.pages || "",
      excerpt: source.excerpt || source.text || "",
      content_type: source.content_type || "",
      information_scope: source.information_scope || "",
      url: source.url || "",
    });
}

function syncCombatResourcesToCampaign(campaign, combat, retrievedSources = []) {
  if (!campaign || !combat || !Array.isArray(combat.participants)) return;
  campaign.npcOverlays ||= [];
  const overlays = campaign.npcOverlays || [];
  for (const participant of combat.participants) {
    if (participant.persistence !== "campaign" || !participant.npc_id) continue;
    let overlay = overlays.find((item) => item.npc_id === participant.npc_id);
    if (!overlay) {
      const sourceProfile = retrievedSources.find((source) => source.file === participant.base_profile_ref
        && ["npc_profile", "npc_index"].includes(source.content_type));
      if (!sourceProfile || window.npcState.normalizeNpcId(participant.name) !== participant.npc_id) continue;
      overlay = {
        npc_id: participant.npc_id,
        name: participant.name,
        is_campaign_created: false,
        base_profile_ref: participant.base_profile_ref,
        public_description: "",
        current_motivation: null,
        current_attitude: null,
        npc_knowledge: [],
        player_discoveries: [],
        conditions: [],
        relationships: [],
        developments: [],
        stat_overrides: {},
        created_at: Date.now(),
      };
      overlays.push(overlay);
    }
    overlay.combat_state = {
      health_marks: Array.isArray(participant.health_marks) ? participant.health_marks.slice() : [],
      faith_current: participant.faith_current ?? null,
      faith_max: participant.faith_max ?? null,
      willpower_current: participant.willpower_current ?? null,
      willpower_max: participant.willpower_max ?? null,
      ammunition: Array.isArray(participant.ammunition) ? participant.ammunition.map((item) => ({ ...item })) : [],
      conditions: Array.isArray(participant.conditions) ? participant.conditions.slice() : [],
      position: participant.position || "",
      last_combat_at: Date.now(),
    };
    overlay.updated_at = Date.now();
  }
}

function stageProposals(response) {
  const session = activeSession();
  const campaign = getCampaign();
  if (!session || !campaign) return;
  session.pendingUpdates ||= [];
  const proposals = [];
  const npcUpdates = Array.isArray(response.npc_updates) ? response.npc_updates : [];
  npcUpdates.forEach((update) => {
    if (update.update_type === "npc_knowledge") {
      // This is Storyteller-only state, so persist it without exposing its contents in the player review dialog.
      const { event } = window.npcState.applyNpcUpdate(campaign, update, makeId());
      appendCampaignEvent("npc_private_knowledge_updated", { npcEventId: event.event_id, npcId: event.npc_id }, campaign, session);
      return;
    }
    const privateMechanicalUpdate = update.update_type === "stat_change";
    proposals.push({
      id: makeId(),
      kind: "npc",
      title: privateMechanicalUpdate ? "Private NPC mechanical update" : update.title || `${update.npc_name || "NPC"} update`,
      description: privateMechanicalUpdate
        ? "A private NPC Trait rating change is proposed. The Storyteller will keep its mechanical details hidden."
        : update.description || update.value || update.reason || update.change || JSON.stringify(update),
      payload: update,
      decision: null,
    });
  });

  const memory = response.memory_updates;
  if (memory && !Array.isArray(memory) && typeof memory === "object") {
    if (typeof memory.scene_summary === "string" && memory.scene_summary.trim()) {
      session.sceneSummary = memory.scene_summary.trim().slice(0, 2400);
    }
    if (!session.summaryManuallyEdited && typeof memory.chapter_summary === "string" && memory.chapter_summary.trim()) {
      const nextSummary = memory.chapter_summary.trim().slice(0, 3000);
      if (nextSummary !== session.summary) {
        session.summary = nextSummary;
        appendCampaignEvent("session_summary_updated", { source: "storyteller" }, campaign, session);
      }
    }
  }
  if (Array.isArray(memory)) {
    memory.forEach((update) => proposals.push({
      id: makeId(), kind: "memory", title: update.title || "Campaign memory update",
      description: update.description || update.fact || update.change || JSON.stringify(update), payload: update, decision: null,
    }));
  } else if (memory && typeof memory === "object") {
    const knownFacts = new Set((campaign.campaignBible?.establishedFacts || []).map((item) => String(typeof item === "string" ? item : item?.text || "").trim().toLowerCase()));
    const knownThreads = new Set((campaign.campaignBible?.persistentThreads || []).map((item) => String(typeof item === "string" ? item : item?.text || "").trim().toLowerCase()));
    session.pendingUpdates.filter((item) => item.kind === "memory").forEach((item) => {
      const payload = item.payload || {};
      [...(Array.isArray(payload.new_facts) ? payload.new_facts : []), ...(payload.new_fact ? [payload.new_fact] : [])]
        .forEach((fact) => knownFacts.add(String(fact || "").trim().toLowerCase()));
      [...(Array.isArray(payload.unresolved_threads) ? payload.unresolved_threads : []), ...(payload.unresolved_thread ? [payload.unresolved_thread] : [])]
        .forEach((thread) => knownThreads.add(String(thread || "").trim().toLowerCase()));
    });
    const facts = [...new Set((Array.isArray(memory.new_facts) ? memory.new_facts : []).map((item) => String(item || "").trim()).filter(Boolean))]
      .filter((fact) => !knownFacts.has(fact.toLowerCase()));
    const rawThreads = memory.unresolved_events || memory.unresolved_threads;
    const threads = [...new Set((Array.isArray(rawThreads) ? rawThreads : []).map((item) => String(item || "").trim()).filter(Boolean))]
      .filter((thread) => !knownThreads.has(thread.toLowerCase()));
    if (facts.length || threads.length) {
      const existingProposal = session.pendingUpdates.find((item) => item.kind === "memory"
        && item.title === "Durable chronicle memory" && !item.decision);
      if (existingProposal) {
        existingProposal.payload.new_facts.push(...facts);
        existingProposal.payload.unresolved_threads.push(...threads);
        existingProposal.payload.new_facts = [...new Set(existingProposal.payload.new_facts)];
        existingProposal.payload.unresolved_threads = [...new Set(existingProposal.payload.unresolved_threads)];
        existingProposal.description = [
          ...existingProposal.payload.new_facts.map((fact) => `Established fact: ${fact}`),
          ...existingProposal.payload.unresolved_threads.map((thread) => `Persistent thread: ${thread}`),
        ].join("\n");
      } else {
        const lines = [
          ...facts.map((fact) => `Established fact: ${fact}`),
          ...threads.map((thread) => `Persistent thread: ${thread}`),
        ];
        proposals.push({
          id: makeId(), kind: "memory", title: "Durable chronicle memory",
          description: lines.join("\n"), payload: { new_facts: facts, unresolved_threads: threads }, decision: null,
        });
      }
    }
  }
  session.pendingUpdates.push(...proposals);
}

function handleStorytellerResponse(response, expectedSessionId = null, expectedRequestId = null) {
  const session = activeSession();
  if (!session || (expectedSessionId && session.id !== expectedSessionId)) return;
  if (response?.sessionId && response.sessionId !== session.id) return;
  if (expectedRequestId && session.lastRequest?.requestId !== expectedRequestId) return;
  if (response?.requestId && session.lastRequest?.requestId && response.requestId !== session.lastRequest.requestId) return;
  if (response?.error) {
    setOperationalError(String(response.error));
    return;
  }

  const sources = normalizeSources(response?.sources || response?.retrieval_notes || []);
  const narration = typeof response?.narration === "string" ? response.narration.trim() : "";
  const rawStatus = String(response?.turn_status || "").toLowerCase();
  const rollRequests = Array.isArray(response.roll_requests) ? response.roll_requests : [];
  const npcRolls = Array.isArray(response.npc_rolls) ? response.npc_rolls : [];
  const turnType = session.lastRequest?.type;
  const hasSubmittedPendingRoll = !!session.pendingRoll?.submittedResult;
  const resolvingSubmittedRoll = hasSubmittedPendingRoll && ["roll_result", "clarification_response"].includes(turnType);
  const resolvedPendingRoll = resolvingSubmittedRoll ? { ...session.pendingRoll } : null;
  if (!new Set(["awaiting_roll", "awaiting_roll_result", "awaiting_clarification", "awaiting_player_action"]).has(rawStatus)) {
    setOperationalError("The Storyteller response had an unknown turn status. The turn was not advanced.");
    return;
  }
  if (rollRequests.length > 1) {
    setOperationalError("The response contained multiple roll requests. Only one unresolved roll is supported, so the turn was not advanced.");
    return;
  }
  if (npcRolls.length > 3 || npcRolls.some((roll) => !isValidNpcRollRecord(roll))) {
    setOperationalError("The response contained an invalid NPC roll record. The turn was not advanced.");
    return;
  }
  if (rawStatus === "awaiting_roll" || rawStatus === "awaiting_roll_result") {
    if (rollRequests.length !== 1 || (session.pendingRoll && !resolvingSubmittedRoll)) {
      setOperationalError("The response contained an invalid roll request. The turn was not advanced.");
      return;
    }
    const request = rollRequests[0];
    if (!request || typeof request.pool !== "string" || !request.pool.trim()
      || typeof request.reason !== "string" || !request.reason.trim()
      || request.actor !== "player"
      || !["dice_pool", "initiative"].includes(request.roll_type)
      || (request.roll_type === "dice_pool" && (!Number.isInteger(request.difficulty) || request.difficulty < 2 || request.difficulty > 10))
      || (request.roll_type === "initiative" && request.difficulty != null)) {
      setOperationalError("The player roll request is incomplete or has an invalid roll type/difficulty. The turn was not advanced.");
      return;
    }
  } else if (rollRequests.length) {
    setOperationalError("The response included a roll request but marked the turn ready for another action. The turn was not advanced.");
    return;
  }
  if (rawStatus === "awaiting_clarification" && !narration && !response?.clarification_prompt) {
    setOperationalError("The Storyteller requested clarification without a question. The turn was not advanced.");
    return;
  }
  if (rawStatus === "awaiting_player_action" && !narration && turnType !== "roll_result" && turnType !== "clarification_response") {
    setOperationalError("The Storyteller returned an empty narration. The turn was not advanced.");
    return;
  }

  const campaign = getCampaign();
  const activeStory = campaign?.campaignBible?.storyHistory?.find((story) => story.id === campaign.campaignBible.activeStoryId && story.status === "active") || null;
  let storyUpdate;
  let worldUpdates = [];
  let experienceAward = null;
  let awardCharacter = null;
  try {
    storyUpdate = window.storyProgression.validateStoryUpdate(response?.story_update ?? null, activeStory?.id || null);
    worldUpdates = window.worldState.validateWorldUpdates(response?.world_updates, campaign?.campaignBible?.worldState, {
      allowed: rawStatus === "awaiting_player_action" && turnType !== "chapter_end" && rollRequests.length === 0,
    });
    if (turnType === "chapter_end") {
      if (rawStatus !== "awaiting_player_action" || rollRequests.length) throw new Error("A chapter award requires a completed chapter-end response.");
      experienceAward = window.storyProgression.validateExperienceAward(response?.experience_award);
      awardCharacter = getCharacter(session.characterId);
      if (!awardCharacter) throw new Error("The character linked to this chapter could not be found.");
      if (session.chapterAward || (campaign?.experienceAwards || []).some((award) => award.sessionId === session.id)) {
        throw new Error("This chapter has already received an XP award.");
      }
      if (session.combat?.status === "active") throw new Error("End active combat before completing this chapter.");
    } else if (response?.experience_award != null) {
      throw new Error("XP can only be awarded after an explicit End Chapter request.");
    }
  } catch (error) {
    setOperationalError(`The Storyteller returned an invalid story or experience update: ${error.message}`);
    return;
  }

  const noCombatChange = { action: "none", reason: "", objective: null, round: null, end_reason: null, outcome: null, settled: null, participants: [] };
  let combatUpdate;
  let nextCombatState;
  try {
    combatUpdate = window.combatState.validateCombatUpdate(
      response?.combat_update || noCombatChange,
      session.combat || window.combatState.emptyCombatState(),
      {
        campaign: { npc_overlays: session.lastRequest?.campaign?.npc_overlays || [] },
        retrievedSources: sources,
        proposedNpcIds: (response?.npc_updates || []).filter((item) => item.update_type === "new_npc").map((item) => item.npc_id),
      },
    );
    if (combatUpdate.action === "end" && (rawStatus !== "awaiting_player_action" || rollRequests.length)) {
      throw new Error("Combat cannot end while a roll or clarification is still pending.");
    }
    nextCombatState = window.combatState.applyCombatUpdate(session.combat, combatUpdate);
  } catch (error) {
    setOperationalError(`The Storyteller returned an invalid combat-state update: ${error.message}`);
    return;
  }

  // Validate the complete transition before appending narration or changing the pending transaction.
  npcRolls.forEach((roll) => {
    appendCampaignEvent("npc_roll_resolved", {
      messageId: null,
      npcName: roll.npc_name,
      rollType: roll.roll_type,
      pool: roll.pool,
      dice: roll.dice,
      successes: roll.successes,
      total: roll.total,
      difficulty: roll.difficulty,
    }, getCampaign(), session);
  });
  if (narration) {
    const narrationMessage = createMessage("storyteller", "narration", narration, { sources });
    session.messages.push(narrationMessage);
    appendCampaignEvent("storyteller_narration", { messageId: narrationMessage.id, sourceFiles: sources.map((source) => source.file).filter(Boolean) }, getCampaign(), session);
  }
  if (response?.clarification_prompt) {
    const clarificationMessage = createMessage("storyteller", "clarification", response.clarification_prompt, { sources });
    session.messages.push(clarificationMessage);
    appendCampaignEvent("storyteller_clarification", { messageId: clarificationMessage.id, sourceFiles: sources.map((source) => source.file).filter(Boolean) }, getCampaign(), session);
  }

  if (resolvingSubmittedRoll && rawStatus !== "awaiting_clarification") {
    const resolvedId = session.pendingRoll.rollId;
    appendCampaignEvent("player_roll_interpreted", { rollId: resolvedId, reportedResult: session.pendingRoll.submittedResult }, getCampaign(), session);
    const resolvedMessage = session.messages.find((message) => message.type === "roll_request" && message.rollId === resolvedId);
    if (resolvedMessage) resolvedMessage.resolved = true;
    session.pendingRoll = null;
  }

  if (rawStatus === "awaiting_roll" || rawStatus === "awaiting_roll_result") {
    const request = rollRequests[0];
    const roll = {
      ...request,
      rollId: request.id || makeId(),
      sessionId: session.id,
      turnId: expectedRequestId || session.lastRequest?.requestId || null,
      stateVersion: (session.stateVersion || 0) + 1,
      sceneStateSnapshot: session.sceneState || "",
      sourceRefs: sources,
      sources,
      type: "roll_request",
      role: "storyteller",
      text: "",
      createdAt: Date.now(),
    };
    session.pendingRoll = { ...roll, submittedResult: null };
    session.messages.push(roll);
    appendCampaignEvent("player_roll_requested", {
      rollId: roll.rollId,
      rollType: roll.roll_type,
      pool: roll.pool,
      difficulty: roll.difficulty,
      sourceFiles: sources.map((source) => source.file).filter(Boolean),
    }, getCampaign(), session);
    session.turnStatus = "awaiting_roll_result";
  } else if (rawStatus === "awaiting_clarification") {
    session.turnStatus = "awaiting_clarification";
  } else if (rawStatus === "awaiting_player_action") {
    session.turnStatus = "awaiting_player_action";
    session.pendingRoll = null;
  }

  const priorCombatStatus = session.combat?.status || "inactive";
  if (combatUpdate.action !== "none") {
    session.combat = nextCombatState;
    syncCombatResourcesToCampaign(getCampaign(), session.combat, sources);
    const eventType = combatUpdate.action === "start" ? "combat_started"
      : combatUpdate.action === "end" ? "combat_ended" : "combat_tracker_updated";
    appendCampaignEvent(eventType, {
      round: session.combat.round,
      endReason: combatUpdate.action === "end" ? combatUpdate.end_reason : null,
      settled: combatUpdate.action === "end" ? combatUpdate.settled : null,
    }, getCampaign(), session);
  }
  if (resolvedPendingRoll?.roll_type === "initiative") {
    const totalText = resolvedPendingRoll.submittedResult.trim();
    if (session.combat?.status === "active" && /^-?\d+$/.test(totalText)) {
      session.combat.player_initiative_total = Number(totalText);
    }
  }
  if (priorCombatStatus === "active" && session.combat?.status === "ended") {
    syncCombatResourcesToCampaign(getCampaign(), session.combat, sources);
  }

  if (storyUpdate) {
    const storyEvent = window.storyProgression.applyStoryUpdate(campaign, storyUpdate, makeId, Date.now());
    session.storyId = storyEvent.story.id;
    const eventType = storyEvent.action === "started" ? "story_started"
      : storyEvent.action === "concluded" ? "story_concluded" : "story_updated";
    appendCampaignEvent(eventType, {
      storyId: storyEvent.story.id,
      title: storyEvent.story.title,
      summary: storyEvent.story.summary,
      outcome: storyEvent.story.outcome || null,
      reason: storyEvent.reason,
    }, campaign, session);
    if (storyEvent.action === "concluded") {
      session.messages.push(createMessage("system", "note", `Story concluded · ${storyEvent.story.title}. ${storyEvent.story.outcome}`));
    }
  }
  if (worldUpdates.length) {
    window.worldState.applyWorldUpdates(campaign, worldUpdates, (type, details) => appendCampaignEvent(type, details, campaign, session), Date.now());
  }
  if (!session.storyId && campaign?.campaignBible?.activeStoryId) session.storyId = campaign.campaignBible.activeStoryId;
  if (experienceAward) {
    try {
      const record = window.storyProgression.awardChapterExperience(campaign, awardCharacter, session, experienceAward, makeId, Date.now());
      const awardMessage = createMessage("system", "note", `Chapter completed · +${record.points} XP. ${record.reason}`);
      session.messages.push(awardMessage);
      appendCampaignEvent("chapter_experience_awarded", {
        awardId: record.id,
        characterId: record.characterId,
        points: record.points,
        reason: record.reason,
        storyId: record.storyId,
      }, campaign, session);
    } catch (error) {
      setOperationalError(`The chapter XP award could not be applied: ${error.message}`);
      return;
    }
  }

  const pendingUpdateCount = session.pendingUpdates?.length || 0;
  stageProposals(response || {});
  const newProposals = session.pendingUpdates.slice(pendingUpdateCount);
  if (newProposals.length) {
    appendCampaignEvent("storyteller_updates_proposed", {
      proposalIds: newProposals.map((proposal) => proposal.id),
      kinds: [...new Set(newProposals.map((proposal) => proposal.kind))],
    }, getCampaign(), session);
  }
  session.stateVersion = (session.stateVersion || 0) + 1;
  appendCampaignEvent("storyteller_turn_completed", {
    requestId: expectedRequestId || session.lastRequest?.requestId || null,
    turnStatus: session.turnStatus,
    npcRollCount: npcRolls.length,
    pendingRollId: session.pendingRoll?.rollId || null,
  }, getCampaign(), session);
  session.error = null;
  session.lastRequest = null;
  persist();
  renderChat();
}

function submitRollResult(form) {
  const session = activeSession();
  const result = new FormData(form).get("result")?.toString().trim();
  if (!session?.pendingRoll || !result || session.pendingRoll.submittedResult) return;
  session.pendingRoll.submittedResult = result;
  const resultMessage = createMessage("player", "roll_result", result);
  session.messages.push(resultMessage);
  appendCampaignEvent("player_roll_result_submitted", { messageId: resultMessage.id, rollId: session.pendingRoll.rollId, rollType: session.pendingRoll.roll_type || "dice_pool" }, getCampaign(), session);
  dispatchTurn({
    type: "roll_result",
    rollRequestId: session.pendingRoll.rollId,
    result,
    rollRequest: session.pendingRoll,
  });
}

function requestChapterEnd() {
  const session = activeSession();
  const campaign = getCampaign();
  if (!session || !campaign || session.chapterAward || session.turnStatus !== "awaiting_player_action"
    || session.pendingRoll || session.combat?.status === "active") return;
  appendCampaignEvent("chapter_end_requested", {}, campaign, session);
  dispatchTurn({
    type: "chapter_end",
    text: "Complete this chapter. Award the automatic 5 XP plus any justified discretionary XP, for a total of 5–9 XP. Decide whether the current story arc has also concluded.",
  });
}

function cancelPendingRollRequest() {
  const session = activeSession();
  if (!session?.pendingRoll || session.pendingRoll.submittedResult) return;
  const rollId = session.pendingRoll.rollId;
  const message = session.messages.find((item) => item.type === "roll_request" && item.rollId === rollId);
  if (message) message.cancelled = true;
  appendCampaignEvent("player_roll_request_cancelled", { rollId }, getCampaign(), session);
  session.pendingRoll = null;
  session.lastRequest = null;
  session.error = null;
  session.turnStatus = "awaiting_player_action";
  session.messages.push(createMessage("system", "note", "You cancelled the pending roll request without reporting a result."));
  persist();
  renderChat();
}

function abandonPendingRollResolution() {
  const session = activeSession();
  if (!session?.pendingRoll?.submittedResult || session.turnStatus === "processing") return;
  const rollId = session.pendingRoll.rollId;
  const rollMessage = session.messages.find((item) => item.type === "roll_request" && item.rollId === rollId);
  if (rollMessage) rollMessage.cancelled = true;
  appendCampaignEvent("player_roll_resolution_abandoned", { rollId, resultMessageId: session.messages.find((item) => item.type === "roll_result" && item.text === session.pendingRoll.submittedResult)?.id || null }, getCampaign(), session);
  session.pendingRoll = null;
  session.lastRequest = null;
  session.error = null;
  session.turnStatus = "awaiting_player_action";
  session.messages.push(createMessage("system", "note", "You abandoned the submitted roll's unresolved action. Its reported result remains in the transcript, but no outcome was applied."));
  persist();
  renderChat();
}

function isValidNpcRollRecord(roll) {
  if (!roll || typeof roll.npc_name !== "string" || !roll.npc_name.trim()
    || typeof roll.pool !== "string" || !roll.pool.trim()
    || !Number.isInteger(roll.dice_count) || roll.dice_count < 1 || roll.dice_count > 30
    || !Array.isArray(roll.dice) || roll.dice.length !== roll.dice_count
    || roll.dice.some((die) => !Number.isInteger(die) || die < 1 || die > 10)) return false;
  if (roll.roll_type === "initiative") {
    return roll.dice_count === 1
      && roll.difficulty == null
      && Number.isInteger(roll.initiative_rating)
      && roll.initiative_rating >= -10
      && roll.initiative_rating <= 20
      && roll.total === roll.dice[0] + roll.initiative_rating
      && roll.successes == null;
  }
  return roll.roll_type === "dice_pool"
    && Number.isInteger(roll.difficulty) && roll.difficulty >= 2 && roll.difficulty <= 10
    && Number.isInteger(roll.successes) && roll.successes >= 0 && roll.successes <= roll.dice_count
    && ["success", "failure", "botch"].includes(roll.outcome);
}

function openSourceInspector(messageId) {
  const session = activeSession();
  const message = session?.messages?.find((item) => item.id === messageId);
  const visibleSources = playerVisibleSources(message?.sources);
  if (!visibleSources.length) return;
  elements.sourceList.innerHTML = visibleSources.map((source) => `
    <article class="source-card">
      <div class="source-card-heading"><h3>${escapeHtml(source.title)}</h3>${source.page ? `<span>Page ${escapeHtml(source.page)}</span>` : ""}</div>
      ${source.file ? `<p class="source-file">${escapeHtml(source.file)}</p>` : ""}
      ${source.section ? `<p class="source-section">${escapeHtml(source.section)}</p>` : ""}
      ${source.excerpt ? `<blockquote>${escapeHtml(source.excerpt)}</blockquote>` : `<p class="field-help">No excerpt was provided for this source.</p>`}
    </article>`).join("");
  elements.sourceDialog.showModal();
}

function openReviewDialog() {
  const session = activeSession();
  if (!session?.pendingUpdates?.length) return;
  elements.proposalList.innerHTML = session.pendingUpdates.map((proposal) => `
    <article class="proposal-card" data-proposal-id="${escapeHtml(proposal.id)}">
      <div class="proposal-heading"><span class="proposal-kind">${proposal.kind === "npc" ? "NPC proposal" : "Memory proposal"}</span><h3>${escapeHtml(proposal.title)}</h3></div>
      <p>${escapeHtml(proposal.description)}</p>
      <div class="proposal-decisions" role="group" aria-label="Decision for ${escapeHtml(proposal.title)}">
        <button type="button" class="decision-button ${proposal.decision === "accepted" ? "selected accept" : ""}" data-proposal-decision="accepted">Accept</button>
        <button type="button" class="decision-button ${proposal.decision === "rejected" ? "selected reject" : ""}" data-proposal-decision="rejected">Reject</button>
      </div>
    </article>`).join("");
  elements.saveReviewButton.disabled = session.pendingUpdates.some((proposal) => !proposal.decision);
  if (!elements.reviewDialog.open) elements.reviewDialog.showModal();
}

function renderNpcs() {
  const campaign = getCampaign();
  if (!campaign || !Array.isArray(campaign.npcOverlays) || !campaign.npcOverlays.length) {
    elements.npcList.innerHTML = `<p class="empty-proposals">No campaign-specific NPC overlays yet. Source-book profiles are retrieved as needed; their base files are never edited.</p>`;
    return;
  }
  const history = campaign.npcUpdateHistory || [];
  elements.npcList.innerHTML = campaign.npcOverlays.map((overlay) => {
    const events = history.filter((event) => event.npc_id === overlay.npc_id)
      .sort((left, right) => left.accepted_at - right.accepted_at);
    const latestActive = [...events].reverse().find((event) => !event.rolled_back_at);
    const discoveries = overlay.player_discoveries || [];
    const developments = overlay.developments || [];
    return `<article class="npc-overlay-card">
      <div class="npc-overlay-heading"><div><span class="eyebrow">${overlay.is_campaign_created ? "Campaign NPC" : "Campaign overlay"}</span><h3>${escapeHtml(overlay.name)}</h3></div>${overlay.base_profile_ref ? `<span class="npc-base-reference">Base profile preserved</span>` : ""}</div>
      ${overlay.base_profile_ref ? `<p class="npc-base-file">${escapeHtml(overlay.base_profile_ref)}</p>` : ""}
      ${overlay.public_description ? `<p>${escapeHtml(overlay.public_description)}</p>` : ""}
      ${developments.length ? `<section><strong>Accepted developments</strong><ul>${developments.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></section>` : ""}
      ${discoveries.length ? `<section><strong>Facts established as discovered</strong><ul>${discoveries.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></section>` : ""}
      ${(overlay.npc_knowledge || []).length ? `<p class="npc-private-note">Additional NPC-only knowledge is tracked separately and is not shown here.</p>` : ""}
      ${events.length ? `<section class="npc-history"><strong>Update history</strong>${events.map((event) => `
        <div class="npc-history-row ${event.rolled_back_at ? "rolled-back" : ""}">
          <span>${escapeHtml(event.title)}${event.rolled_back_at ? " · rolled back" : ""}</span>
          ${event === latestActive ? `<button class="card-action danger" type="button" data-action="rollback-npc-update" data-event-id="${escapeHtml(event.event_id)}">Roll back latest update</button>` : ""}
        </div>`).join("")}</section>` : ""}
    </article>`;
  }).join("");
}

function openNpcDialog() {
  renderNpcs();
  elements.npcDialog.showModal();
}

function rollbackNpcUpdate(eventId) {
  const campaign = getCampaign();
  if (!campaign) return;
  const rolledBackAt = Date.now();
  if (!window.npcState.rollbackNpcUpdate(campaign, eventId, rolledBackAt)) return;
  const acceptedRecord = campaign.acceptedUpdates?.find((record) => record.npcEventId === eventId);
  if (acceptedRecord) acceptedRecord.rolledBackAt = rolledBackAt;
  campaign.reviewLog ||= [];
  campaign.reviewLog.push({
    id: makeId(),
    kind: "npc_rollback",
    rollback_of: eventId,
    reviewedAt: rolledBackAt,
  });
  appendCampaignEvent("npc_overlay_rolled_back", { npcEventId: eventId }, campaign, activeSession(campaign));
  persist();
  renderNpcs();
}

function saveProposalDecisions() {
  const session = activeSession();
  const campaign = getCampaign();
  if (!session || !campaign || session.pendingUpdates.some((proposal) => !proposal.decision)) return;
  campaign.acceptedUpdates ||= [];
  campaign.reviewLog ||= [];
  window.npcState.ensureNpcCollections(campaign);
  session.pendingUpdates.forEach((proposal) => {
    const record = { ...proposal, reviewedAt: Date.now() };
    const decisionEvent = appendCampaignEvent("storyteller_update_reviewed", {
      proposalId: proposal.id,
      kind: proposal.kind,
      title: proposal.title,
      decision: proposal.decision,
    }, campaign, session);
    record.eventId = decisionEvent?.id || null;
    if (proposal.decision === "accepted" && proposal.kind === "npc") {
      const { event } = window.npcState.applyNpcUpdate(campaign, proposal.payload, makeId(), record.reviewedAt);
      record.npcEventId = event.event_id;
      syncCombatResourcesToCampaign(campaign, session.combat);
      appendCampaignEvent("npc_overlay_update_accepted", {
        npcEventId: event.event_id,
        npcId: event.npc_id,
        updateType: event.update_type,
      }, campaign, session);
    }
    if (proposal.decision === "rejected" && proposal.kind === "npc" && proposal.payload?.update_type === "new_npc") {
      const rejectedNpcId = window.npcState.normalizeNpcId(proposal.payload.npc_id, proposal.payload.npc_name);
      (session.combat?.participants || []).forEach((participant) => {
        if (participant.npc_id !== rejectedNpcId) return;
        participant.persistence = "encounter";
        participant.npc_id = null;
      });
    }
    campaign.reviewLog.push(record);
    if (proposal.decision === "accepted") {
      campaign.acceptedUpdates.push(record);
      if (proposal.kind === "memory") {
        const payload = proposal.payload || {};
        const facts = [...(Array.isArray(payload.new_facts) ? payload.new_facts : []), ...(payload.new_fact ? [payload.new_fact] : [])];
        const threads = [
          ...(Array.isArray(payload.unresolved_threads) ? payload.unresolved_threads : []),
          ...(payload.unresolved_thread ? [payload.unresolved_thread] : []),
        ];
        campaign.campaignBible ||= { summary: "", establishedFacts: [], worldNotes: "", persistentThreads: [] };
        campaign.campaignBible.establishedFacts ||= [];
        campaign.campaignBible.persistentThreads ||= [];
        session.establishedFacts ||= [];
        session.unresolvedThreads ||= [];
        for (const item of facts) {
          const factText = String(item || "").trim();
          if (!factText) continue;
          const alreadyKnown = campaign.campaignBible.establishedFacts.some((fact) =>
            String(typeof fact === "string" ? fact : fact.text).trim().toLowerCase() === factText.toLowerCase());
          if (alreadyKnown) continue;
          const factEvent = appendCampaignEvent("campaign_fact_established", { proposalId: proposal.id, fact: factText }, campaign, session);
          const factRecord = {
            id: makeId(), text: factText, sourceEventId: factEvent?.id || record.eventId,
            sourceSessionId: session.id, createdAt: record.reviewedAt,
          };
          campaign.campaignBible.establishedFacts.push(factRecord);
          session.establishedFacts.push(factText);
        }
        for (const item of threads) {
          const threadText = String(item || "").trim();
          if (!threadText) continue;
          const alreadyKnown = campaign.campaignBible.persistentThreads.some((thread) =>
            String(typeof thread === "string" ? thread : thread.text).trim().toLowerCase() === threadText.toLowerCase());
          if (alreadyKnown) continue;
          const threadEvent = appendCampaignEvent("campaign_thread_established", { proposalId: proposal.id, thread: threadText }, campaign, session);
          campaign.campaignBible.persistentThreads.push({
            id: makeId(), text: threadText, sourceEventId: threadEvent?.id || record.eventId,
            sourceSessionId: session.id, createdAt: record.reviewedAt,
          });
          session.unresolvedThreads.push(threadText);
        }
      }
    }
  });
  session.pendingUpdates = [];
  elements.reviewDialog.close();
  persist();
  renderChat();
}

function openMemoryDialog() {
  const session = activeSession();
  if (!session) return;
  elements.sceneStateInput.value = session.sceneState || "";
  elements.sceneSummaryInput.value = session.sceneSummary || "";
  elements.sessionSummaryInput.value = session.summary || "";
  elements.autoSummaryInput.checked = session.summaryManuallyEdited !== true;
  renderArchivedScenes(session);
  elements.memoryDialog.showModal();
}

function renderArchivedScenes(session) {
  const memories = Array.isArray(session?.sceneMemories) ? session.sceneMemories : [];
  elements.sceneMemoryList.innerHTML = memories.length
    ? [...memories].reverse().map((memory) => {
      const preview = memory.summary || memory.sceneState || "No scene notes";
      return `<article class="archived-scene-row"><strong>${escapeHtml(memory.title || "Archived scene")}</strong>${memory.createdAt ? ` · ${escapeHtml(formatDate(memory.createdAt))}` : ""}<br>${escapeHtml(preview)}</article>`;
    }).join("")
    : `<p class="field-help">No scenes archived yet.</p>`;
}

function archiveCurrentScene() {
  const campaign = getCampaign();
  const session = activeSession(campaign);
  if (!campaign || !session) return;
  const before = {
    sceneState: session.sceneState || "",
    sceneSummary: session.sceneSummary || "",
    summary: session.summary || "",
  };
  session.sceneState = elements.sceneStateInput.value.trim();
  session.sceneSummary = elements.sceneSummaryInput.value.trim();
  session.summary = elements.sessionSummaryInput.value.trim();
  session.summaryManuallyEdited = !elements.autoSummaryInput.checked;
  const memory = window.campaignMemory.archiveCurrentScene(session, makeId);
  if (!memory) return;
  appendCampaignEvent("scene_archived", { sceneId: memory.id, title: memory.title }, campaign, session);
  appendCampaignEvent("scene_notes_edited", {
    before,
    after: { sceneState: session.sceneState, sceneSummary: session.sceneSummary, summary: session.summary },
  }, campaign, session);
  elements.sceneStateInput.value = session.sceneState;
  elements.sceneSummaryInput.value = session.sceneSummary;
  elements.sessionSummaryInput.value = session.summary;
  renderArchivedScenes(session);
  persist();
  renderSessions();
}

function campaignEventLabel(event) {
  const detail = event.details || {};
  const names = {
    campaign_created: `Campaign created · ${detail.name || "Untitled campaign"}`,
    session_created: `Session started · ${detail.name || "Session"}`,
    session_resumed: `Session resumed · ${detail.name || "Session"}`,
    classic_opening_scene_started: "Classic Campaign opening scene began",
    open_world_opening_scene_started: "Open World opening scene began",
    player_action_submitted: "Player action submitted",
    player_roll_result_submitted: `Player roll result submitted · ${detail.rollType || "roll"}`,
    player_roll_requested: `Manual player roll requested · ${detail.rollType || "roll"}`,
    player_roll_interpreted: "Player roll interpreted by the Storyteller",
    npc_roll_resolved: "Private Storyteller roll resolved",
    player_roll_request_cancelled: "Pending player roll cancelled",
    player_roll_resolution_abandoned: "Submitted roll resolution abandoned; no outcome applied",
    storyteller_narration: "Storyteller narration recorded",
    storyteller_clarification: "Storyteller clarification requested",
    storyteller_updates_proposed: `Storyteller proposed ${detail.proposalIds?.length || 0} update(s)`,
    story_started: `Story started · ${detail.title || "Untitled story"}`,
    story_updated: `Story updated · ${detail.title || "Untitled story"}`,
    story_concluded: `Story concluded · ${detail.title || "Untitled story"}${detail.outcome ? ` · ${detail.outcome}` : ""}`,
    chapter_end_requested: "Chapter completion requested",
    chapter_experience_awarded: `Chapter XP awarded · ${detail.points || 0} XP`,
    storyteller_update_reviewed: `${detail.kind === "npc" ? "NPC" : "Memory"} proposal ${detail.decision || "reviewed"} · ${detail.title || "Update"}`,
    npc_overlay_update_accepted: `NPC overlay updated · ${detail.npcId || "NPC"}`,
    npc_private_knowledge_updated: `Private NPC knowledge updated · ${detail.npcId || "NPC"}`,
    combat_started: "Combat mode started",
    combat_tracker_updated: "Combat tracker updated",
    combat_ended: `Combat mode ended${detail.endReason ? ` · ${detail.endReason}` : ""}`,
    campaign_fact_established: `Campaign fact established · ${detail.fact || "Fact"}`,
    session_summary_updated: "Session summary updated",
    scene_archived: `Scene archived · ${detail.title || "Scene"}`,
    campaign_bible_edited: "Campaign Bible edited",
    npc_rollback: "NPC overlay update rolled back",
    scene_notes_edited: "Scene notes edited",
    campaign_settings_edited: "Campaign settings edited",
    world_state_updated: "Storyteller world state advanced",
    world_state_retired: "Storyteller world thread retired",
  };
  return names[event.type] || event.type.replaceAll("_", " ");
}

function renderCampaignEventLog() {
  const campaign = getCampaign();
  const events = Array.isArray(campaign?.eventLog) ? campaign.eventLog.slice(-100).reverse() : [];
  elements.campaignEventList.innerHTML = events.length ? events.map((event) => `
    <article class="campaign-event-entry">
      <time datetime="${new Date(event.occurredAt || 0).toISOString()}">${escapeHtml(formatDateTime(event.occurredAt))}</time>
      <strong>${escapeHtml(campaignEventLabel(event))}</strong>
      ${event.sessionId ? `<small>Session ${escapeHtml(String(event.sessionId).slice(0, 8))}${event.turnId ? ` · Turn ${escapeHtml(String(event.turnId).slice(0, 8))}` : ""}</small>` : ""}
    </article>`).join("") : `<p class="empty-proposals">No chronicle events recorded yet.</p>`;
}

function formatDateTime(timestamp) {
  if (!timestamp) return "Time not recorded";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(timestamp));
}

function openCampaignBibleDialog() {
  const campaign = getCampaign();
  if (!campaign) return;
  campaign.campaignBible ||= { summary: "", establishedFacts: [], worldNotes: "", persistentThreads: [] };
  const activeStory = window.storyProgression.ensureCampaignStoryTracking(campaign, makeId, Date.now());
  elements.campaignBibleSummaryInput.value = campaign.campaignBible.summary || "";
  elements.campaignBibleStoryInput.value = campaign.campaignBible.activeStorySummary || "";
  elements.campaignStoryStatus.textContent = activeStory
    ? `Active story · ${activeStory.title}`
    : "No active story is currently tracked.";
  const storyHistory = [...(campaign.campaignBible.storyHistory || [])].reverse();
  elements.campaignStoryHistory.innerHTML = storyHistory.length
    ? storyHistory.slice(0, 8).map((story) => `<li><strong>${escapeHtml(story.title || "Untitled story")}</strong> · ${story.status === "concluded" ? "Concluded" : "Active"}${story.status === "concluded" && story.outcome ? `<span>${escapeHtml(story.outcome)}</span>` : ""}</li>`).join("")
    : `<li>No stories concluded yet.</li>`;
  elements.campaignBibleFactsInput.value = (campaign.campaignBible.establishedFacts || [])
    .map((fact) => typeof fact === "string" ? fact : fact.text)
    .filter(Boolean)
    .join("\n");
  elements.campaignBibleThreadsInput.value = (campaign.campaignBible.persistentThreads || [])
    .map((thread) => typeof thread === "string" ? thread : thread.text)
    .filter(Boolean)
    .join("\n");
  elements.campaignBibleWorldNotesInput.value = campaign.campaignBible.worldNotes || "";
  renderCampaignEventLog();
  elements.campaignBibleDialog.showModal();
}

function saveCampaignBible(event) {
  event.preventDefault();
  const campaign = getCampaign();
  if (!campaign) return;
  campaign.campaignBible ||= { summary: "", establishedFacts: [], worldNotes: "", persistentThreads: [] };
  const bible = campaign.campaignBible;
  const before = {
    summary: bible.summary || "",
    activeStorySummary: bible.activeStorySummary || "",
    worldNotes: bible.worldNotes || "",
    establishedFacts: (bible.establishedFacts || []).map((fact) => typeof fact === "string" ? fact : fact.text),
    persistentThreads: (bible.persistentThreads || []).map((thread) => typeof thread === "string" ? thread : thread.text),
  };
  const summary = elements.campaignBibleSummaryInput.value.trim();
  const activeStorySummary = elements.campaignBibleStoryInput.value.trim();
  const worldNotes = elements.campaignBibleWorldNotesInput.value.trim();
  const factTexts = [...new Set(elements.campaignBibleFactsInput.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean))];
  const threadTexts = [...new Set(elements.campaignBibleThreadsInput.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean))];
  const after = { summary, activeStorySummary, worldNotes, establishedFacts: factTexts, persistentThreads: threadTexts };
  const beforeKey = JSON.stringify(before);
  const afterKey = JSON.stringify(after);
  if (beforeKey !== afterKey) {
    const eventRecord = appendCampaignEvent("campaign_bible_edited", {
      before,
      after,
    }, campaign, activeSession(campaign));
    const existingFacts = new Map((bible.establishedFacts || []).map((fact) => {
      const normalized = typeof fact === "string" ? { text: fact } : fact;
      return [String(normalized.text || "").toLowerCase(), normalized];
    }));
    bible.summary = summary;
    bible.activeStorySummary = activeStorySummary;
    const activeStory = window.storyProgression.ensureCampaignStoryTracking(campaign, makeId, Date.now());
    if (activeStory) {
      activeStory.summary = activeStorySummary;
      activeStory.updatedAt = Date.now();
    }
    bible.worldNotes = worldNotes;
    bible.establishedFacts = factTexts.map((text) => existingFacts.get(text.toLowerCase()) || ({
      id: makeId(),
      text,
      sourceEventId: eventRecord?.id || null,
      sourceSessionId: activeSession(campaign)?.id || null,
      createdAt: Date.now(),
    }));
    const existingThreads = new Map((bible.persistentThreads || []).map((thread) => {
      const normalized = typeof thread === "string" ? { text: thread } : thread;
      return [String(normalized.text || "").toLowerCase(), normalized];
    }));
    bible.persistentThreads = threadTexts.map((text) => existingThreads.get(text.toLowerCase()) || ({
      id: makeId(),
      text,
      sourceEventId: eventRecord?.id || null,
      sourceSessionId: activeSession(campaign)?.id || null,
      createdAt: Date.now(),
    }));
    bible.updatedAt = Date.now();
  }
  elements.campaignBibleDialog.close();
  persist();
}

function setCampaignBackupFeedback(message, isError = false) {
  elements.campaignBackupFeedback.textContent = message;
  elements.campaignBackupFeedback.hidden = !message;
  elements.campaignBackupFeedback.classList.toggle("error", isError);
}

function exportCampaignBackup() {
  const campaign = getCampaign();
  if (!campaign) return;
  try {
    const backup = window.campaignBackup.makeCampaignBackup(campaign, state.characters);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${window.npcState.normalizeNpcId(campaign.name) || "campaign"}-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  setCampaignBackupFeedback("Campaign backup downloaded. Keep it somewhere safe; it includes transcripts, private NPC and world-state notes, combat resources and rolls, overlays, the Campaign Bible, and event log.");
  } catch (error) {
    setCampaignBackupFeedback(error?.message || "The campaign backup could not be created.", true);
  }
}

async function importCampaignBackup() {
  const file = elements.campaignBackupFile.files?.[0];
  elements.campaignBackupFile.value = "";
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) {
    setCampaignBackupFeedback("Backup files must be 10 MB or smaller.", true);
    return;
  }
  try {
    const bundle = JSON.parse(await file.text());
    const imported = window.campaignBackup.restoreCampaignBackup(bundle, makeId);
    window.storyProgression.ensureCampaignStoryTracking(imported.campaign, makeId, Date.now());
    imported.campaign.name = `${imported.campaign.name} (Imported)`;
    imported.campaign.createdAt = Date.now();
    const previousState = {
      campaigns: state.campaigns,
      characters: state.characters,
      selectedCampaignId: state.selectedCampaignId,
      selectedCharacterId: state.selectedCharacterId,
      view: state.view,
    };
    state.campaigns = [imported.campaign, ...state.campaigns];
    state.characters = [...imported.characters, ...state.characters];
    state.selectedCampaignId = imported.campaign.id;
    const selectedSession = imported.campaign.sessions.find((session) => session.id === imported.campaign.activeSessionId);
    state.selectedCharacterId = imported.campaign.characterId || selectedSession?.characterId || null;
    state.view = state.selectedCharacterId ? "chat" : "characters";
    if (state.selectedCharacterId) imported.campaign.characterId = state.selectedCharacterId;
    if (selectedSession) recoverInterruptedSession(selectedSession);
    if (!persist()) {
      Object.assign(state, previousState);
      setCampaignBackupFeedback("The backup was valid, but there is not enough browser storage to import it. Export or remove older local data and try again.", true);
      return;
    }
    render();
    elements.campaignBibleSummaryInput.value = imported.campaign.campaignBible?.summary || "";
    elements.campaignBibleFactsInput.value = (imported.campaign.campaignBible?.establishedFacts || []).map((fact) => typeof fact === "string" ? fact : fact.text).filter(Boolean).join("\n");
    elements.campaignBibleThreadsInput.value = (imported.campaign.campaignBible?.persistentThreads || []).map((thread) => typeof thread === "string" ? thread : thread.text).filter(Boolean).join("\n");
    elements.campaignBibleWorldNotesInput.value = imported.campaign.campaignBible?.worldNotes || "";
    renderCampaignEventLog();
    setCampaignBackupFeedback("Backup imported as a separate campaign. Its sessions, character links, NPC overlays, Campaign Bible and event log were restored.");
  } catch (error) {
    setCampaignBackupFeedback(error?.message || "This campaign backup could not be imported.", true);
  }
}

function openSessionsDialog() {
  renderSessions();
  elements.sessionsDialog.showModal();
}

function previewScenario(type) {
  const session = activeSession();
  if (!session) return;

  if (type === "error") {
    setOperationalError("Preview: the local Storyteller request timed out. Your transcript remains saved.");
    return;
  }
  if (type === "processing") {
    session.turnStatus = "processing";
    session.error = null;
    persist();
    renderChat();
    const sessionId = session.id;
    window.setTimeout(() => {
      const current = activeSession();
      if (current?.id === sessionId && current.turnStatus === "processing") {
        current.turnStatus = "awaiting_player_action";
        persist();
        renderChat();
      }
    }, 1800);
    return;
  }

  if (type === "roll") {
    handleStorytellerResponse({
      turn_status: "awaiting_roll",
      narration: "The old lock gives under your careful touch, but a fine wire runs from the latch into the dark cellar. You can tell someone prepared a warning, though not whether it still works.",
      roll_requests: [{
        id: makeId(), pool: "Perception + Investigation", attribute: "Perception", ability: "Investigation",
        difficulty: 7, reason: "Identify how the wire is connected and whether disturbing it will trigger the trap.",
        modifiers: [],
      }],
      sources: [{ title: "Core Rules — Dice Mechanics", section: "Difficulty and success", page: "Reference pending", excerpt: "Preview citation only. Connect a retrieval source to show verified passages here." }],
    });
  } else if (type === "clarification") {
    handleStorytellerResponse({
      turn_status: "awaiting_clarification",
      narration: "Before I resolve that, are you trying to calm the witness or pressure them into answering? The approach may change what is at stake.",
      sources: [],
    });
  } else if (type === "updates") {
    handleStorytellerResponse({
      turn_status: "awaiting_player_action",
      narration: "The caretaker recognizes the symbol, but keeps his own history with it to himself. A name slips out before he can stop himself: Elias Vale.",
      npc_updates: [{ npc_name: "The caretaker", title: "Caretaker recognizes the symbol", description: "The caretaker recognizes the symbol and appears personally connected to it.", reason: "Preview proposal" }],
      memory_updates: { new_facts: ["Elias Vale is connected to the symbol."] },
      retrieval_notes: [{ title: "Setting Lore — Symbols", section: "Unverified sample", page: "—", excerpt: "Preview citation only. This is not a rulebook or campaign source." }],
    });
  }
}

function setLlmFeedback(message = "", isError = false) {
  elements.llmSettingsFeedback.textContent = message;
  elements.llmSettingsFeedback.hidden = !message;
  elements.llmSettingsFeedback.classList.toggle("error", isError);
}

function resetModelPicker(provider) {
  const placeholder = provider === "azure-foundry" ? "Choose model / deployment…" : "Load models to choose one";
  elements.openRouterModelSelect.replaceChildren(new Option(placeholder, ""));
  if (provider === "azure-foundry") {
    elements.openRouterModelSelect.add(new Option("GPT-6 Luna · gpt-6-luna (verify deployment)", "gpt-6-luna"));
    elements.openRouterModelSelect.add(new Option("GPT-5.6 Sol · gpt-5.6-sol (verify deployment)", "gpt-5.6-sol"));
    elements.modelSelectionHelp.textContent = "GPT-6 Luna and GPT-5.6 Sol are suggested deployment names, not guaranteed Azure IDs. Azure routes this value as the deployment name; enter the exact name shown in your Foundry resource if it differs.";
  } else {
    elements.modelSelectionHelp.textContent = "The model must support JSON structured output. The model list is filtered where the provider reports that capability; custom IDs are checked when used.";
  }
  elements.openRouterModelSelect.dataset.provider = provider;
}

function updateAzureEndpointPreview() {
  const resourceName = elements.azureResourceName.value.trim();
  if (!resourceName) {
    elements.azureEndpointPreview.textContent = "Enter a resource name or provide a custom endpoint override below.";
    return;
  }
  const domain = elements.azureEndpointType.value === "azure-openai"
    ? "openai.azure.com"
    : "services.ai.azure.com";
  elements.azureEndpointPreview.textContent = `Derived endpoint: https://${resourceName}.${domain}/openai/v1`;
}

function renderLlmStatus(status) {
  const configured = !!status?.configured;
  const provider = status?.provider || "openrouter";
  if (elements.openRouterModelSelect.dataset.provider !== provider) resetModelPicker(provider);
  elements.llmKeyStatus.dataset.serverProvider = provider;
  elements.llmProviderSelect.value = provider;
  elements.customProviderFields.hidden = provider === "openrouter";
  elements.azureResourceFields.hidden = provider !== "azure-foundry";
  elements.azureResourceName.value = status?.resourceName || "";
  elements.azureEndpointType.value = status?.azureEndpointType || "foundry";
  updateAzureEndpointPreview();
  elements.customProviderBaseUrl.value = status?.baseUrl || "";
  elements.customProviderBaseUrlLabel.textContent = provider === "azure-foundry" ? "Custom endpoint override (optional)" : "API base URL";
  elements.customProviderBaseUrlHelp.textContent = provider === "azure-foundry"
    ? "Leave blank to derive the endpoint from the Azure resource name above, or paste the exact endpoint shown by Azure. Use the advanced path for versioned deployment URLs."
    : "Use the provider’s OpenAI-compatible base URL. HTTPS is required except for loopback local services.";
  elements.customChatPath.value = status?.chatPath || "chat/completions";
  elements.customModelsPath.value = status?.modelsPath ?? "models";
  elements.customAuthHeader.value = status?.authHeader || "Authorization";
  elements.customAuthPrefix.value = status?.authPrefix ?? "Bearer";
  elements.customProviderBaseUrl.placeholder = provider === "azure-foundry"
    ? "https://<resource>.services.ai.azure.com/openai/v1"
    : "https://api.example.com/v1";
  elements.providerDisclosure.textContent = provider === "openrouter"
    ? "Turns, recent conversation, and relevant campaign/character context are sent to OpenRouter. Requests exclude providers that OpenRouter lists as collecting user data; a model may be unavailable if no compatible route meets this setting."
    : provider === "azure-foundry"
      ? "Turns and campaign/character context are sent directly to your Azure AI Foundry endpoint. Enter your resource name, API key, and deployment/model name; review your Azure data policies."
      : "Turns, recent conversation, and relevant campaign/character context are sent to the configured API endpoint. Review that provider’s data and retention policies before sending sensitive information.";
  elements.llmKeyStatus.dataset.configured = String(configured);
  const keyAvailable = !!status?.keyAvailable || configured;
  elements.llmKeyStatus.dataset.keyAvailable = String(keyAvailable);
  elements.rememberApiKey.checked = status?.keyPersistent === true;
  elements.openRouterApiKey.placeholder = status?.keyPersistent
    ? "A key is saved; enter a new key to replace it"
    : "Paste your provider key";
  if (!keyAvailable) {
    const providerName = provider === "openrouter" ? "OpenRouter" : provider === "azure-foundry" ? "Azure AI Foundry" : "provider";
    elements.llmKeyStatusText.textContent = `No ${providerName} API key configured on the local backend.`;
  } else if (status.keySource === "environment") {
    elements.llmKeyStatusText.textContent = "Provider key loaded from the local environment.";
  } else if (status.keySource === "saved") {
    elements.llmKeyStatusText.textContent = "Provider key loaded from this device’s local settings file.";
  } else if (!configured) {
    elements.llmKeyStatusText.textContent = "A provider key is available; complete the endpoint settings for this provider.";
  } else {
    elements.llmKeyStatusText.textContent = "Provider key is held in local backend memory for this run.";
  }

  const semanticState = status?.retrieval?.semantic;
  const retrievalStatusMessages = {
    ready: "Local semantic retrieval is ready.",
    loading_cache: "Checking the local semantic index; keyword retrieval remains available.",
    loading_model: "Loading the local embedding model; keyword retrieval remains available.",
    indexing: "Building the local semantic index in the background; keyword retrieval remains available.",
    unavailable: "Semantic indexing is unavailable; keyword and rule routing remain available. Run `npm run index-knowledge` after resolving the local model issue.",
    not_loaded: "The local semantic index will build on first use. Run `npm run index-knowledge` to prepare it before play.",
  };
  elements.retrievalStatusText.textContent = retrievalStatusMessages[semanticState] || "";

  const currentModel = status?.model || "";
  const optionExists = Array.from(elements.openRouterModelSelect.options).some((option) => option.value === currentModel);
  if (currentModel && optionExists) {
    elements.openRouterModelSelect.value = currentModel;
    elements.customModelId.value = "";
  } else if (currentModel) {
    elements.customModelId.value = currentModel;
  }
}

async function refreshLlmStatus() {
  try {
    const status = await window.storytellerClient.getStatus();
    renderLlmStatus(status);
    if (Number(status.apiVersion) !== 20) {
      setLlmFeedback("Restart the local backend to apply the latest Storyteller workflow changes.", true);
    }
  } catch (error) {
    elements.llmKeyStatus.dataset.configured = "false";
    elements.llmKeyStatus.dataset.keyAvailable = "false";
    elements.llmKeyStatusText.textContent = error.message;
  }
}

async function requireCurrentBackend() {
  const status = await window.storytellerClient.getStatus();
  if (Number(status.apiVersion) !== 20) {
    throw new Error("Restart the local backend to apply the latest Storyteller workflow changes.");
  }
}

async function openLlmSettings() {
  setLlmFeedback("");
  elements.llmSettingsDialog.showModal();
  await refreshLlmStatus();
}

async function loadProviderModels() {
  const enteredKey = elements.openRouterApiKey.value.trim();
  const provider = elements.llmProviderSelect.value;
  const baseUrl = elements.customProviderBaseUrl.value.trim();
  const resourceName = elements.azureResourceName.value.trim();
  const configuredForProvider = elements.llmKeyStatus.dataset.configured === "true"
    && elements.llmKeyStatus.dataset.serverProvider === provider;
  const keyAvailable = elements.llmKeyStatus.dataset.keyAvailable === "true";
  if (provider === "openai-compatible" && !baseUrl) {
    setLlmFeedback("Enter the OpenAI-compatible API base URL first.", true);
    elements.customProviderBaseUrl.focus();
    return;
  }
  if (provider === "azure-foundry" && !baseUrl && !resourceName) {
    setLlmFeedback("Enter your Azure resource name or a custom endpoint override first.", true);
    elements.azureResourceName.focus();
    return;
  }
  if (!enteredKey && !keyAvailable && !configuredForProvider) {
    setLlmFeedback("Add a provider API key before loading models.", true);
    elements.openRouterApiKey.focus();
    return;
  }
  elements.loadModelsButton.disabled = true;
  setLlmFeedback("Loading models advertised with structured-output support…");
  try {
    await requireCurrentBackend();
    if (enteredKey || !configuredForProvider) {
      const settings = {
        provider,
        baseUrl,
        resourceName,
        azureEndpointType: elements.azureEndpointType.value,
        chatPath: elements.customChatPath.value.trim(),
        modelsPath: elements.customModelsPath.value.trim(),
        authHeader: elements.customAuthHeader.value.trim(),
        authPrefix: elements.customAuthPrefix.value.trim(),
        rememberApiKey: elements.rememberApiKey.checked,
      };
      if (enteredKey) settings.apiKey = enteredKey;
      const saved = await window.storytellerClient.saveSettings(settings);
      elements.openRouterApiKey.value = "";
      renderLlmStatus(saved);
    }

    const result = await window.storytellerClient.listModels();
    const models = Array.isArray(result.models) ? result.models : [];
    resetModelPicker(provider);
    models.forEach((model) => {
      if (Array.from(elements.openRouterModelSelect.options).some((option) => option.value === model.id)) return;
      const option = new Option(`${model.name || model.id} · ${model.id}`, model.id);
      option.title = model.contextLength ? `${model.contextLength.toLocaleString()} token context` : model.id;
      elements.openRouterModelSelect.add(option);
    });
    const currentModel = result.selectedModel || "";
    if (models.some((model) => model.id === currentModel)) {
      elements.openRouterModelSelect.value = currentModel;
      elements.customModelId.value = "";
    } else if (currentModel) {
      elements.customModelId.value = currentModel;
    }
    setLlmFeedback(result.manualOnly
      ? (provider === "azure-foundry"
        ? "No model catalog path is configured. The Luna and Sol options work only if your Azure deployments use those exact names; otherwise enter the exact deployment name shown in Azure."
        : "This provider has no model catalog path configured. Enter its model or deployment ID manually.")
      : models.length
        ? `Loaded ${models.length} compatible models. Choose one or enter a custom model ID.`
        : "No models were returned. You can enter a model ID manually.");
  } catch (error) {
    setLlmFeedback(error.message, true);
  } finally {
    elements.loadModelsButton.disabled = false;
  }
}

async function saveLlmSettings() {
  const apiKey = elements.openRouterApiKey.value.trim();
  const model = elements.customModelId.value.trim() || elements.openRouterModelSelect.value;
  const provider = elements.llmProviderSelect.value;
  const baseUrl = elements.customProviderBaseUrl.value.trim();
  const resourceName = elements.azureResourceName.value.trim();
  const configuredForProvider = elements.llmKeyStatus.dataset.configured === "true"
    && elements.llmKeyStatus.dataset.serverProvider === provider;
  const keyAvailable = elements.llmKeyStatus.dataset.keyAvailable === "true";
  if (provider === "openai-compatible" && !baseUrl) {
    setLlmFeedback("Enter the OpenAI-compatible API base URL first.", true);
    elements.customProviderBaseUrl.focus();
    return;
  }
  if (provider === "azure-foundry" && !baseUrl && !resourceName) {
    setLlmFeedback("Enter your Azure resource name or a custom endpoint override first.", true);
    elements.azureResourceName.focus();
    return;
  }
  if (!apiKey && !keyAvailable && !configuredForProvider) {
    setLlmFeedback("Enter a provider API key first, or configure a provider key in the local server environment.", true);
    elements.openRouterApiKey.focus();
    return;
  }

  elements.saveLlmSettingsButton.disabled = true;
  setLlmFeedback("Saving provider settings to the local backend…");
  try {
    await requireCurrentBackend();
    const settings = {
      provider,
      baseUrl,
      resourceName,
      azureEndpointType: elements.azureEndpointType.value,
      chatPath: elements.customChatPath.value.trim(),
      modelsPath: elements.customModelsPath.value.trim(),
      authHeader: elements.customAuthHeader.value.trim(),
      authPrefix: elements.customAuthPrefix.value.trim(),
      rememberApiKey: elements.rememberApiKey.checked,
    };
    if (model) settings.model = model;
    if (apiKey) settings.apiKey = apiKey;
    const saved = await window.storytellerClient.saveSettings(settings);
    elements.openRouterApiKey.value = "";
    renderLlmStatus(saved);
    const keyMessage = saved.keyPersistent
      ? "The API key is saved on this device."
      : saved.keySource === "environment"
        ? "The API key is provided by the local environment."
        : "The API key remains in backend memory only.";
    setLlmFeedback(model
      ? `Settings saved. ${keyMessage}`
      : `Connection saved. Load models, choose a model ID, then save again. ${keyMessage}`);
  } catch (error) {
    setLlmFeedback(error.message, true);
  } finally {
    elements.saveLlmSettingsButton.disabled = false;
  }
}

async function clearLlmKey() {
  elements.clearApiKeyButton.disabled = true;
  try {
    const status = await window.storytellerClient.saveSettings({ clearApiKey: true });
    elements.openRouterApiKey.value = "";
    renderLlmStatus(status);
    setLlmFeedback(status.keySource === "environment"
      ? "The saved key was cleared; the backend environment key is still active."
      : "The API key was cleared from backend memory and the local settings file.");
  } catch (error) {
    setLlmFeedback(error.message, true);
  } finally {
    elements.clearApiKeyButton.disabled = false;
  }
}

function deletePendingItem() {
  const pending = state.pendingDelete;
  if (!pending) return;

  if (pending.kind === "campaign") {
    state.campaigns = state.campaigns.filter((campaign) => campaign.id !== pending.id);
    if (state.selectedCampaignId === pending.id) {
      state.selectedCampaignId = null;
      state.selectedCharacterId = null;
      state.view = "campaigns";
    }
  } else {
    state.characters = state.characters.filter((character) => character.id !== pending.id);
    state.campaigns.forEach((campaign) => {
      if (campaign.characterId === pending.id) campaign.characterId = null;
    });
    if (state.selectedCharacterId === pending.id) {
      state.selectedCharacterId = null;
      if (state.view === "chat") state.view = "campaigns";
      if (state.view === "character-library" && state.characterLibraryReturnView === "chat") {
        state.characterLibraryReturnView = "campaigns";
      }
    }
  }

  state.pendingDelete = null;
  elements.confirmDialog.close();
  persist();
  render();
}

elements.createCampaignButton.addEventListener("click", openCampaignCreation);
elements.createCharacterButton.addEventListener("click", () => openCharacterDialog());
elements.llmSettingsButton.addEventListener("click", openLlmSettings);
elements.loadModelsButton.addEventListener("click", loadProviderModels);
elements.saveLlmSettingsButton.addEventListener("click", saveLlmSettings);
elements.clearApiKeyButton.addEventListener("click", clearLlmKey);
elements.llmProviderSelect.addEventListener("change", () => {
  const selectedProvider = elements.llmProviderSelect.value;
  const custom = selectedProvider !== "openrouter";
  elements.customProviderFields.hidden = !custom;
  elements.azureResourceFields.hidden = selectedProvider !== "azure-foundry";
  if (elements.openRouterModelSelect.dataset.provider !== selectedProvider) {
    resetModelPicker(selectedProvider);
    elements.customModelId.value = "";
  }
  if (selectedProvider === "azure-foundry" && elements.llmKeyStatus.dataset.serverProvider !== selectedProvider) {
    elements.customProviderBaseUrl.placeholder = "https://<resource>.services.ai.azure.com/openai/v1";
    elements.customProviderBaseUrlLabel.textContent = "Custom endpoint override (optional)";
    elements.customProviderBaseUrlHelp.textContent = "Leave blank to derive the endpoint from the Azure resource name above, or paste the exact endpoint shown by Azure.";
    elements.azureResourceName.value = "";
    elements.azureEndpointType.value = "foundry";
    updateAzureEndpointPreview();
    elements.customChatPath.value = "chat/completions";
    elements.customModelsPath.value = "";
    elements.customAuthHeader.value = "api-key";
    elements.customAuthPrefix.value = "";
  } else if (selectedProvider === "openai-compatible" && elements.llmKeyStatus.dataset.serverProvider !== selectedProvider) {
    elements.customProviderBaseUrl.placeholder = "https://api.example.com/v1";
    elements.customProviderBaseUrlLabel.textContent = "API base URL";
    elements.customProviderBaseUrlHelp.textContent = "Use the provider’s OpenAI-compatible base URL. HTTPS is required except for loopback local services.";
    elements.customChatPath.value = "chat/completions";
    elements.customModelsPath.value = "models";
    elements.customAuthHeader.value = "Authorization";
    elements.customAuthPrefix.value = "Bearer";
  }
  if (elements.llmKeyStatus.dataset.serverProvider !== selectedProvider) {
    elements.llmKeyStatusText.textContent = "Connection type changed. Add its key and settings, then load models to connect.";
  }
  elements.providerDisclosure.textContent = selectedProvider === "openrouter"
    ? "Turns, recent conversation, and relevant campaign/character context are sent to OpenRouter. Requests exclude providers that OpenRouter lists as collecting user data; a model may be unavailable if no compatible route meets this setting."
    : selectedProvider === "azure-foundry"
      ? "Turns and campaign/character context are sent directly to your Azure AI Foundry endpoint. Enter your resource name, API key, and deployment/model name; review your Azure data policies."
      : "Turns, recent conversation, and relevant campaign/character context are sent to the configured API endpoint. Review that provider’s data and retention policies before sending sensitive information.";
});
elements.azureResourceName.addEventListener("input", updateAzureEndpointPreview);
elements.azureEndpointType.addEventListener("change", updateAzureEndpointPreview);
elements.revealApiKeyButton.addEventListener("click", () => {
  const showing = elements.openRouterApiKey.type === "text";
  elements.openRouterApiKey.type = showing ? "password" : "text";
  elements.revealApiKeyButton.textContent = showing ? "Show" : "Hide";
  elements.revealApiKeyButton.setAttribute("aria-pressed", String(!showing));
});
elements.openRouterModelSelect.addEventListener("change", () => {
  elements.customModelId.value = "";
});
elements.backToCampaigns.addEventListener("click", () => {
  if (state.view === "character-library") {
    state.view = state.characterLibraryReturnView === "chat" && getCampaign() && getCharacter()
      ? "chat"
      : state.characterLibraryReturnView === "characters" && getCampaign()
        ? "characters"
        : "campaigns";
    persist();
    render();
    return;
  }
  state.selectedCampaignId = null;
  state.selectedCharacterId = null;
  state.view = "campaigns";
  persist();
  render();
});
elements.saveCampaignButton.addEventListener("click", saveCampaignSettings);
elements.openWorldForm.addEventListener("submit", createOpenWorldCampaign);
elements.campaignTypeDialog.addEventListener("click", (event) => {
  const button = event.target.closest("[data-campaign-type]");
  if (button) chooseCampaignType(button.dataset.campaignType);
});
elements.classicCampaignList.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="use-classic-seed"]');
  if (button) createClassicCampaign(button.dataset.id, button);
});
elements.backToCampaignTypes.addEventListener("click", () => {
  elements.classicDialog.close();
  elements.campaignTypeDialog.showModal();
});

elements.topbarAction.addEventListener("click", () => {
  if (state.view === "chat") {
    state.selectedCharacterId = null;
    state.view = "campaigns";
  } else if (state.view === "characters") {
    state.selectedCampaignId = null;
    state.selectedCharacterId = null;
    state.view = "campaigns";
  } else if (state.view === "character-library") {
    state.selectedCharacterId = null;
    state.view = "campaigns";
  } else {
    openCampaignCreation();
    return;
  }
  persist();
  render();
});

elements.characterLibraryButton.addEventListener("click", () => {
  if (state.view !== "character-library") {
    state.characterLibraryReturnView = state.view;
    state.view = "character-library";
    render();
  }
});

elements.characterSheetButton.addEventListener("click", () => {
  const character = getCharacter();
  if (character) openCharacterDialog(character.id);
});

elements.campaignList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "new-campaign") openCampaignCreation();
  if (action === "select-campaign") selectCampaign(id);
  if (action === "edit-campaign") openCampaignDialog(id);
  if (action === "delete-campaign") confirmDelete("campaign", id);
});

elements.characterList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "new-character") openCharacterDialog();
  if (action === "use-character") useCharacter(id);
  if (action === "edit-character") openCharacterDialog(id);
  if (action === "export-character") exportCharacterSheet(state.characters.find((character) => character.id === id));
  if (action === "delete-character") confirmDelete("character", id);
});

elements.characterSheetFields.addEventListener("click", (event) => {
  const relationshipAction = event.target.closest('[data-action="add-npc-relationship"], [data-action="remove-npc-relationship"]');
  if (relationshipAction?.dataset.action === "add-npc-relationship") {
    const container = elements.characterSheetFields.querySelector("[data-npc-relationships]");
    if (container && container.children.length < 40) {
      container.insertAdjacentHTML("beforeend", renderNpcRelationshipFields(container.children.length));
    }
    return;
  }
  if (relationshipAction?.dataset.action === "remove-npc-relationship") {
    const container = elements.characterSheetFields.querySelector("[data-npc-relationships]");
    relationshipAction.closest("[data-npc-relationship]")?.remove();
    if (container) reindexNpcRelationshipFields(container);
    return;
  }
  const box = event.target.closest("[data-health-mark]");
  if (!box) return;
  const damageTypes = window.characterSheet.DAMAGE_TYPES;
  const currentIndex = damageTypes.indexOf(box.dataset.damageType || "");
  const nextDamage = damageTypes[(currentIndex + 1) % damageTypes.length];
  const level = box.dataset.sheetPath.slice("health.".length);
  const symbols = { "": "", bashing: "/", lethal: "X", aggravated: "*" };
  const label = `${level}: ${nextDamage || "no damage"}. Click to cycle through bashing, lethal, aggravated, and empty.`;
  box.dataset.damageType = nextDamage;
  box.className = `health-box ${nextDamage ? `damage-${nextDamage}` : ""}`;
  box.textContent = symbols[nextDamage];
  box.setAttribute("aria-label", label);
  box.setAttribute("aria-pressed", nextDamage ? "true" : "false");
  box.title = label;
});

elements.importCharacterSheetButton.addEventListener("click", () => elements.characterSheetFileInput.click());
elements.characterSheetFileInput.addEventListener("change", () => importCharacterSheet(elements.characterSheetFileInput.files?.[0]));

elements.characterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const sheet = readCharacterSheetForm();
  const name = sheet.identity.fallenName.trim();
  if (!name) {
    elements.characterSheetFields.querySelector('[data-sheet-path="identity.fallenName"]')?.focus();
    return;
  }

  const details = {
    name,
    celestialName: name,
    hostName: sheet.identity.hostName,
    house: sheet.identity.house,
    age: sheet.descriptions.hostAge,
    description: sheet.descriptions.hostAppearance,
    celestialDescription: sheet.apocalypticForm.lowTormentDescription,
    fallenBackstory: sheet.history.fallenBackstory,
    hostBackstory: sheet.history.hostBackstory,
    backstory: sheet.history.fallenBackstory,
    sheet,
  };

  if (state.editingCharacterId) {
    const character = getCharacter(state.editingCharacterId);
    if (character) Object.assign(character, details);
    state.editingCharacterId = null;
    elements.characterDialog.close();
    persist();
    render();
    return;
  }

  const character = { id: makeId(), ...details, createdAt: Date.now() };
  state.characters.unshift(character);
  elements.characterDialog.close();
  if (state.view === "characters" && getCampaign()) {
    useCharacter(character.id);
  } else {
    persist();
    render();
  }
});

elements.confirmDeleteButton.addEventListener("click", deletePendingItem);
elements.sessionsButton.addEventListener("click", openSessionsDialog);
elements.endChapterButton.addEventListener("click", requestChapterEnd);
elements.newSessionButton.addEventListener("click", beginNewSession);
elements.memoryButton.addEventListener("click", openMemoryDialog);
elements.archiveSceneButton.addEventListener("click", archiveCurrentScene);
elements.sessionSummaryInput.addEventListener("input", () => {
  if (elements.sessionSummaryInput.value !== (activeSession()?.summary || "")) {
    elements.autoSummaryInput.checked = false;
  }
});
elements.campaignBibleButton.addEventListener("click", openCampaignBibleDialog);
elements.exportCampaignButton.addEventListener("click", exportCampaignBackup);
elements.importCampaignButton.addEventListener("click", () => elements.campaignBackupFile.click());
elements.campaignBackupFile.addEventListener("change", importCampaignBackup);
  elements.npcButton.addEventListener("click", openNpcDialog);
  elements.combatButton.addEventListener("click", openCombatDialog);
elements.reviewButton.addEventListener("click", openReviewDialog);
elements.saveReviewButton.addEventListener("click", saveProposalDecisions);
elements.npcList.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="rollback-npc-update"]');
  if (button) rollbackNpcUpdate(button.dataset.eventId);
});

elements.sessionList.addEventListener("click", (event) => {
  const button = event.target.closest('[data-action="resume-session"]');
  if (button) resumeSession(button.dataset.id);
});

elements.proposalList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-proposal-decision]");
  if (!button) return;
  const card = button.closest("[data-proposal-id]");
  const proposal = activeSession()?.pendingUpdates?.find((item) => item.id === card?.dataset.proposalId);
  if (!proposal) return;
  proposal.decision = button.dataset.proposalDecision;
  openReviewDialog();
});

elements.feed.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  if (button.dataset.action === "show-sources") openSourceInspector(button.dataset.messageId);
  if (button.dataset.action === "cancel-roll-request") cancelPendingRollRequest();
  if (button.dataset.action === "abandon-roll-resolution") abandonPendingRollResolution();
  if (button.dataset.action === "retry-turn") {
    const request = activeSession()?.lastRequest;
    if (request) dispatchTurn(request);
  }
  if (button.dataset.action === "dismiss-error") {
      const session = activeSession();
      if (!session) return;
      const hasSubmittedRoll = !!session.pendingRoll?.submittedResult;
      session.error = null;
      session.turnStatus = hasSubmittedRoll ? "error" : session.pendingRoll ? "awaiting_roll_result" : "awaiting_player_action";
      if (!hasSubmittedRoll) session.lastRequest = null;
    persist();
    renderChat();
  }
});

elements.feed.addEventListener("submit", (event) => {
  const form = event.target.closest(".roll-result-form");
  if (!form) return;
  event.preventDefault();
  submitRollResult(form);
});

elements.memoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const session = activeSession();
  if (!session) return;
  const before = { sceneState: session.sceneState || "", sceneSummary: session.sceneSummary || "", summary: session.summary || "" };
  session.sceneState = elements.sceneStateInput.value.trim();
  session.sceneSummary = elements.sceneSummaryInput.value.trim();
  session.summary = elements.sessionSummaryInput.value.trim();
  session.summaryManuallyEdited = !elements.autoSummaryInput.checked;
  appendCampaignEvent("scene_notes_edited", {
    before,
    after: { sceneState: session.sceneState, sceneSummary: session.sceneSummary, summary: session.summary },
  }, getCampaign(), session);
  elements.memoryDialog.close();
  persist();
  renderSessions();
});

elements.campaignBibleForm.addEventListener("submit", saveCampaignBible);

window.addEventListener("storyteller:response", (event) => {
  handleStorytellerResponse(event.detail || {});
});

elements.previewTools.addEventListener("click", (event) => {
  const button = event.target.closest("[data-preview]");
  if (!button) return;
  previewScenario(button.dataset.preview);
  elements.previewTools.open = false;
});

document.addEventListener("click", (event) => {
  const closeButton = event.target.closest("[data-close-dialog]");
  if (!closeButton) return;
  document.getElementById(closeButton.dataset.closeDialog)?.close();
  state.pendingDelete = null;
});

for (const dialog of [
  elements.campaignDialog,
  elements.campaignTypeDialog,
  elements.classicDialog,
  elements.openWorldDialog,
  elements.characterDialog,
  elements.confirmDialog,
  elements.sessionsDialog,
  elements.memoryDialog,
  elements.campaignBibleDialog,
  elements.sourceDialog,
  elements.reviewDialog,
  elements.npcDialog,
  elements.combatDialog,
  elements.llmSettingsDialog,
]) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
      state.pendingDelete = null;
    }
  });
}

function resizeInput() {
  elements.input.style.height = "auto";
  elements.input.style.height = `${Math.min(elements.input.scrollHeight, 180)}px`;
  elements.sendButton.disabled = elements.input.value.trim().length === 0;
  elements.characterCount.textContent = `${elements.input.value.length} / 4000`;
}

elements.input.addEventListener("input", resizeInput);
elements.input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    elements.composer.requestSubmit();
  }
});

elements.composer.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = elements.input.value.trim();
  const session = activeSession();
  if (!text || !session) return;
  if (session.turnStatus === "error" && !session.pendingRoll) {
    const priorStatus = session.lastRequest?.session?.turn_status;
    session.turnStatus = priorStatus === "awaiting_clarification" ? "awaiting_clarification" : "awaiting_player_action";
    session.error = null;
    session.lastRequest = null;
  }
  if (!["awaiting_player_action", "awaiting_clarification"].includes(session.turnStatus)) return;

  const requestType = session.turnStatus === "awaiting_clarification" ? "clarification_response" : "player_action";
  const actionMessage = createMessage("player", "action", text);
  session.messages.push(actionMessage);
  appendCampaignEvent("player_action_submitted", { messageId: actionMessage.id, actionType: requestType }, getCampaign(), session);
  dispatchTurn({ type: requestType, text });

  elements.input.value = "";
  resizeInput();
  if (!elements.input.disabled) elements.input.focus();
});

const canResume = getCampaign() && getCharacter() && getCampaign().characterId === getCharacter().id;
if (canResume) {
  state.view = "chat";
  const session = getOrCreateSession(getCampaign(), state.selectedCharacterId);
  if (session.turnStatus === "processing") {
    session.turnStatus = "error";
    session.error = "The app closed while this turn was processing. Your transcript is saved; retry when the Storyteller service is available.";
  }
} else {
  state.selectedCharacterId = null;
  state.view = "campaigns";
}
resizeInput();
render();
persist();
refreshLlmStatus();
