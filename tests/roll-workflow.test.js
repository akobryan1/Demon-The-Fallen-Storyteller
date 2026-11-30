"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { STORYTELLER_SCHEMA, validateTurnRequest, validateAndNormalizeResponse, validateNpcUpdate, makeProviderMessages, makeRetrievalQuery, loreResolutionContext, isSupernaturalProfileQuery, isLivingWorldGuidanceQuery, isOocOnlyTurnText, retrieveTormentSoakSupport, shouldRetryForMissingRules, sourceRecoveryInstruction, rollNpcDice, resolveNpcRollSequence } = require("../server.js");

function turnRequest(overrides = {}) {
  return {
    requestId: "turn-1",
    sessionId: "session-1",
    type: "player_action",
    text: "I examine the lock.",
    campaign: {},
    character: {},
    session: { id: "session-1", turn_status: "awaiting_player_action", pending_roll: null },
    ...overrides,
  };
}

function modelResponse(overrides = {}) {
  return {
    turn_status: "awaiting_player_action",
    narration: "The lock is old and rusted.",
    clarification_prompt: null,
    roll_requests: [],
    npc_updates: [],
    world_updates: [],
    combat_update: { action: "none", reason: "", objective: null, round: null, end_reason: null, outcome: null, settled: null, participants: [] },
    memory_updates: { scene_summary: null, chapter_summary: null, new_facts: [], unresolved_events: [] },
    story_update: null,
    experience_award: null,
    retrieval_notes: [],
    ...overrides,
  };
}

const pending = {
  rollId: "roll-1",
  pool: "Perception + Investigation",
  attribute: "Perception",
  ability: "Investigation",
  difficulty: 7,
  reason: "Determine whether the lock was tampered with.",
  submittedResult: "2 successes",
};

test("structured response schema caps turns at one roll request", () => {
  assert.equal(STORYTELLER_SCHEMA.properties.roll_requests.maxItems, 1);
  assert.deepEqual(STORYTELLER_SCHEMA.properties.turn_status.enum, [
    "awaiting_player_action",
    "awaiting_roll",
    "resolving_npc_roll",
    "awaiting_clarification",
  ]);
  assert.ok(STORYTELLER_SCHEMA.required.includes("combat_update"));
  assert.ok(STORYTELLER_SCHEMA.properties.memory_updates.required.includes("chapter_summary"));
  assert.ok(STORYTELLER_SCHEMA.required.includes("story_update"));
  assert.ok(STORYTELLER_SCHEMA.required.includes("world_updates"));
  assert.equal(STORYTELLER_SCHEMA.properties.world_updates.maxItems, 3);
  assert.equal(STORYTELLER_SCHEMA.required.includes("experience_award"), true);
});

test("causal world-state updates are normalized only on completed in-fiction turns", () => {
  const worldUpdate = {
    action: "upsert", id: "night-court", kind: "faction", name: "Night Court",
    aim: "Protect its feeding territory.", state: "Watching the club district.", location: "East district",
    visibility: "hidden", trigger: "A rival violates its territory.", reason: "The character investigated a reported feeding site.",
  };
  const campaign = { campaign_bible: { world_state: [] } };
  const complete = validateAndNormalizeResponse(modelResponse({ world_updates: [worldUpdate] }), turnRequest({ campaign }));
  assert.equal(complete.world_updates[0].id, "night-court");
  assert.equal(complete.world_updates[0].visibility, "hidden");

  const pendingRoll = validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_roll",
    roll_requests: [{ actor: "player", roll_type: "dice_pool", pool: "Perception + Investigation", attribute: "Perception", ability: "Investigation", difficulty: 6, reason: "Find a clue.", modifiers: [], dice_count: null, npc_name: null, initiative_rating: null }],
    world_updates: [worldUpdate],
  }), turnRequest({ campaign }));
  assert.deepEqual(pendingRoll.world_updates, []);

  const chapterEnd = validateAndNormalizeResponse(modelResponse({ world_updates: [worldUpdate], experience_award: { points: 5, reason: "Chapter complete." } }), turnRequest({
    type: "chapter_end", text: "End the chapter.", campaign,
    session: { id: "session-1", turn_status: "awaiting_player_action", pending_roll: null, chapter_awarded: false },
  }));
  assert.deepEqual(chapterEnd.world_updates, []);
  const oocQuestion = validateAndNormalizeResponse(modelResponse({ world_updates: [worldUpdate] }), turnRequest({
    text: "(OOC: Could a vampire be involved?)", campaign,
  }));
  assert.deepEqual(oocQuestion.world_updates, []);
  assert.throws(() => validateAndNormalizeResponse(modelResponse({ world_updates: [{ ...worldUpdate, reason: "" }] }), turnRequest({ campaign })), /in-fiction cause/);
});

test("chapter-end responses award 5–9 XP only for explicit chapter completion", () => {
  const request = turnRequest({ type: "chapter_end", text: "Complete this chapter.", session: { id: "session-1", turn_status: "awaiting_player_action", pending_roll: null, chapter_awarded: false } });
  const response = validateAndNormalizeResponse(modelResponse({ experience_award: { points: 8, reason: "Strong roleplay and a hard-won success." } }), request);
  assert.deepEqual(response.experience_award, { points: 8, reason: "Strong roleplay and a hard-won success." });
  assert.equal(validateAndNormalizeResponse(modelResponse(), turnRequest()).experience_award, null);
  assert.throws(() => validateAndNormalizeResponse(modelResponse({ experience_award: { points: 10, reason: "Too much." } }), request), /5–9 XP/);
  assert.throws(() => validateAndNormalizeResponse(modelResponse({ experience_award: { points: 6, reason: "Not an end-of-chapter turn." } }), turnRequest()), /explicit chapter-end/);
});

test("story conclusion updates must match the active arc and resolve it explicitly", () => {
  const active = { ...turnRequest(), campaign: { campaign_bible: { active_story: { id: "story-1", title: "The Missing Ledger", summary: "Find the stolen records." } } } };
  const storyUpdate = { action: "conclude", story_id: "story-1", title: null, summary: "The ledger was recovered, but the court fractures.", outcome: "Compromise", reason: "The central search reached a decisive outcome." };
  const normalized = validateAndNormalizeResponse(modelResponse({ story_update: storyUpdate }), active);
  assert.equal(normalized.story_update.action, "conclude");
  assert.throws(() => validateAndNormalizeResponse(modelResponse({ story_update: { ...storyUpdate, story_id: "other-story" } }), active), /does not match/);
  assert.throws(() => validateAndNormalizeResponse(modelResponse({ story_update: { ...storyUpdate, summary: null } }), active), /final summary and outcome/);
});

test("accepts a valid player-reported roll result for the active request", () => {
  const request = turnRequest({
    type: "roll_result",
    rollRequestId: pending.rollId,
    result: pending.submittedResult,
    session: { id: "session-1", turn_status: "awaiting_roll_result", pending_roll: pending },
  });
  assert.doesNotThrow(() => validateTurnRequest(request));
});

test("chapter completion is an explicit safe turn and cannot repeat after XP has been awarded", () => {
  const request = turnRequest({ type: "chapter_end", text: "Complete this chapter.", session: { id: "session-1", turn_status: "awaiting_player_action", pending_roll: null, chapter_participated: true } });
  assert.doesNotThrow(() => validateTurnRequest(request));
  assert.throws(() => validateTurnRequest({ ...request, session: { ...request.session, chapter_participated: false } }), /at least one player action/);
  assert.throws(() => validateTurnRequest({ ...request, session: { ...request.session, chapter_awarded: true } }), /already been completed/);
  assert.throws(() => validateTurnRequest({ ...request, session: { ...request.session, combat: { status: "active" } } }), /End the active combat/);
});

test("rejects stale, missing, and out-of-order roll results", () => {
  const request = turnRequest({
    type: "roll_result",
    rollRequestId: "old-roll",
    result: pending.submittedResult,
    session: { id: "session-1", turn_status: "awaiting_roll_result", pending_roll: pending },
  });
  assert.throws(() => validateTurnRequest(request), /no longer active/);
  assert.throws(() => validateTurnRequest({
    ...request,
    rollRequestId: pending.rollId,
    session: { id: "session-1", turn_status: "awaiting_player_action", pending_roll: pending },
  }), /not currently awaiting/);
  assert.throws(() => validateTurnRequest({
    ...request,
    rollRequestId: pending.rollId,
    result: "3 successes",
  }), /does not match/);
});

test("permits clarification after a reported result but not while a roll is unsubmitted", () => {
  const clarification = turnRequest({
    type: "clarification_response",
    text: "I am checking for signs of forced entry.",
    session: { id: "session-1", turn_status: "awaiting_clarification", pending_roll: pending },
  });
  assert.doesNotThrow(() => validateTurnRequest(clarification));
  assert.throws(() => validateTurnRequest({
    ...clarification,
    session: { id: "session-1", turn_status: "awaiting_clarification", pending_roll: { ...pending, submittedResult: null } },
  }), /Resolve the current pending roll/);
});

test("accepts a complete roll request and normalizes a stable request ID", () => {
  const normalized = validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_roll",
    narration: "The lock resists your careful inspection.",
    roll_requests: [{
      actor: "player",
      roll_type: "dice_pool",
      pool: "Perception + Investigation",
      attribute: "Perception",
      ability: "Investigation",
      difficulty: 7,
      reason: "Determine whether the lock was tampered with.",
      modifiers: [],
      dice_count: null,
      npc_name: null,
      initiative_rating: null,
    }],
  }), turnRequest());
  assert.equal(normalized.turn_status, "awaiting_roll");
  assert.equal(normalized.roll_requests.length, 1);
  assert.match(normalized.roll_requests[0].id, /^[a-f0-9]{32}$/);
});

test("validates and returns combat transitions with private NPC resource state", () => {
  const participant = {
    participant_id: "watchman-one", npc_id: null, name: "The watchman", side: "opponent", persistence: "encounter",
    base_profile_ref: null, initiative_rating: 3, initiative_total: null,
    traits: [{ name: "Dexterity", rating: 2 }, { name: "Firearms", rating: 1 }],
    health_marks: ["none", "none", "none", "none", "none", "none", "none"],
    faith_current: null, faith_max: null, willpower_current: 3, willpower_max: 3,
    ammunition: [{ weapon: "pistol", current: 6, max: 6 }], conditions: [], position: "At the doorway", status: "active",
  };
  const result = validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_roll",
    narration: "The watchman snaps his attention toward the broken window. Roll initiative.",
    roll_requests: [{
      actor: "player", roll_type: "initiative", pool: "1d10 + Dexterity + Wits", attribute: "Dexterity + Wits", ability: null,
      difficulty: null, reason: "Determine your initiative total as the fight begins.", modifiers: [], dice_count: null, npc_name: null, initiative_rating: null,
    }],
    combat_update: {
      action: "start", reason: "Immediate hostile risk has begun.", objective: "Reach the stairwell.", round: 1,
      end_reason: null, outcome: null, settled: null, participants: [participant],
    },
  }), turnRequest());
  assert.equal(result.combat_update.action, "start");
  assert.equal(result.combat_update.participants[0].willpower_current, 3);
  assert.equal(result.combat_update.participants[0].initiative_total, null);

  assert.throws(() => validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_player_action",
    combat_update: { action: "end", reason: "They stop fighting.", objective: null, round: null, end_reason: "victory", outcome: "Settled.", settled: true, participants: [] },
  }), turnRequest()), /require an active encounter/);
});

test("ignores application roll inputs on manual player roll requests", () => {
  const normalized = validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_roll",
    roll_requests: [{
      actor: "player",
      roll_type: "dice_pool",
      pool: "Dexterity + Stealth",
      attribute: "Dexterity",
      ability: "Stealth",
      difficulty: 6,
      reason: "Move quietly past the guard.",
      modifiers: [],
      dice_count: 5,
      npc_name: "The guard",
      initiative_rating: 3,
    }],
  }), turnRequest());

  assert.equal(normalized.roll_requests[0].actor, "player");
  assert.equal(normalized.roll_requests[0].dice_count, null);
  assert.equal(normalized.roll_requests[0].npc_name, null);
  assert.equal(normalized.roll_requests[0].initiative_rating, null);
});

test("rejects incomplete roll requests and difficulty values outside the edition range", () => {
  for (const difficulty of [1, 2.5, 11, null]) {
    assert.throws(() => validateAndNormalizeResponse(modelResponse({
      turn_status: "awaiting_roll",
      roll_requests: [{
        actor: "player",
        roll_type: "dice_pool",
        pool: "Perception + Investigation",
        attribute: "Perception",
        ability: "Investigation",
        difficulty,
        reason: "Determine whether the lock was tampered with.",
        modifiers: [],
        dice_count: null,
        npc_name: null,
        initiative_rating: null,
      }],
    }), turnRequest()), /exactly one valid request|difficulty from 2 to 10|Dice-pool rolls require/);
  }
  assert.throws(() => validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_roll",
    roll_requests: [{
      actor: "player",
      roll_type: "dice_pool",
      pool: "",
      attribute: null,
      ability: null,
      difficulty: 6,
      reason: "Check the lock.",
      modifiers: [],
      dice_count: null,
      npc_name: null,
      initiative_rating: null,
    }],
  }), turnRequest()), /dice-pool expression/);
});

test("supports initiative requests without treating initiative as a success roll", () => {
  const playerInitiative = validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_roll",
    narration: "Roll one d10 and add your Dexterity + Wits initiative rating.",
    roll_requests: [{
      actor: "player",
      roll_type: "initiative",
      pool: "1d10 + Dexterity + Wits",
      attribute: "Dexterity + Wits",
      ability: null,
      difficulty: null,
      reason: "Determine your initiative total for the start of combat.",
      modifiers: [],
      dice_count: null,
      npc_name: null,
      initiative_rating: null,
    }],
  }), turnRequest());
  assert.equal(playerInitiative.roll_requests[0].roll_type, "initiative");
  assert.equal(playerInitiative.roll_requests[0].difficulty, null);

  const npcInitiative = validateAndNormalizeResponse(modelResponse({
    turn_status: "resolving_npc_roll",
    roll_requests: [{
      actor: "npc",
      roll_type: "initiative",
      npc_name: "The guard",
      pool: "1d10 + Dexterity + Wits",
      attribute: "Dexterity + Wits",
      ability: null,
      difficulty: null,
      reason: "Determine the guard's initiative total.",
      modifiers: [],
      dice_count: 1,
      initiative_rating: 6,
    }],
  }), turnRequest());
  const rolled = rollNpcDice(npcInitiative.roll_requests[0], () => 8);
  assert.equal(rolled.total, 14);
  assert.deepEqual(rolled.dice, [8]);
  assert.equal(rolled.successes, null);

  assert.throws(() => validateAndNormalizeResponse(modelResponse({
    turn_status: "resolving_npc_roll",
    roll_requests: [{
      actor: "npc", roll_type: "initiative", npc_name: "The guard",
      pool: "1d10 + Dexterity + Wits", attribute: null, ability: null,
      difficulty: 6, reason: "Initiative.", modifiers: [], dice_count: 1, initiative_rating: 6,
    }],
  }), turnRequest()), /Initiative rolls have no difficulty/);
});

test("requires a submitted roll transaction to exist before the model resolves it", () => {
  const response = modelResponse({ turn_status: "awaiting_player_action" });
  assert.throws(() => validateAndNormalizeResponse(response, turnRequest({ type: "roll_result" })), /pending request is missing/);
  assert.doesNotThrow(() => validateAndNormalizeResponse(response, turnRequest({
    type: "roll_result",
    session: { id: "session-1", turn_status: "awaiting_roll_result", pending_roll: pending },
  })));
});

test("allows a follow-up roll only as the prior reported roll is resolved", () => {
  const followUp = modelResponse({
    turn_status: "awaiting_roll",
    narration: "The first clue reveals a second uncertainty.",
    roll_requests: [{
      actor: "player",
      roll_type: "dice_pool",
      pool: "Intelligence + Occult",
      attribute: "Intelligence",
      ability: "Occult",
      difficulty: 6,
      reason: "Interpret the newly revealed symbol.",
      modifiers: [],
      dice_count: null,
      npc_name: null,
      initiative_rating: null,
    }],
  });
  const turn = turnRequest({
    type: "roll_result",
    rollRequestId: pending.rollId,
    result: pending.submittedResult,
    session: { id: "session-1", turn_status: "awaiting_roll_result", pending_roll: pending },
  });
  assert.equal(validateAndNormalizeResponse(followUp, turn).roll_requests.length, 1);
  assert.throws(() => validateAndNormalizeResponse(followUp, turnRequest({
    type: "roll_result",
    rollRequestId: pending.rollId,
    result: pending.submittedResult,
  })), /pending request is missing/);
});

test("attaches only backend-selected retrieval citations to the response", () => {
  const source = {
    file: "knowledge/core_rules/03_dice_mechanics.md",
    title: "Dice Mechanics",
    section: "Difficulty",
    page: "220",
    excerpt: "The default difficulty is 6.",
    text: "The default difficulty of any task is 6.",
    content_type: "rules",
  };
  const response = validateAndNormalizeResponse(modelResponse({
    retrieval_notes: [{ title: "Invented citation", section: "No such section", page: "999", excerpt: "Fake" }],
  }), turnRequest({ retrievedSources: [source] }));
  assert.equal(response.retrieval_notes.length, 1);
  assert.equal(response.retrieval_notes[0].file, source.file);
  assert.equal(response.retrieval_notes[0].page, source.page);
});

test("includes retrieved passages and provenance in the model context", () => {
  const source = {
    file: "knowledge/core_rules/03_dice_mechanics.md",
    title: "Dice Mechanics",
    section: "Difficulty",
    page: "220",
    text: "The default difficulty of any task is 6.",
    content_type: "rules",
    information_scope: "storyteller_only",
  };
  const messages = makeProviderMessages(turnRequest({ retrievedSources: [source] }));
  assert.match(messages[1].content, /<retrieved_knowledge>/);
  assert.match(messages[1].content, /The default difficulty of any task is 6/);
  assert.match(messages[1].content, /03_dice_mechanics\.md/);
  assert.match(messages[1].content, /storyteller_only/);
  assert.match(messages[0].content, /do not disclose it in narration/);
});

test("instructs the Storyteller to form supported custom pools for unnamed actions", () => {
  const messages = makeProviderMessages(turnRequest());
  assert.match(messages[0].content, /no dedicated, named feat/i);
  assert.match(messages[0].content, /Perception \+ Alertness/);
  assert.match(messages[0].content, /default difficulty is 6/i);
  assert.match(messages[0].content, /Do not say the pool is unsupported/i);
});

test("world-state context is compact and supernatural appearances require a plausible cause", () => {
  const messages = makeProviderMessages(turnRequest({
    campaign: { campaign_bible: { world_state: [{
      id: "night-court", kind: "faction", name: "Night Court", aim: "Protect its territory.",
      state: "Watching the club district.", location: "East district", visibility: "hidden",
      trigger: "A rival violates its territory.", lastReason: "Private cause should not be forwarded.",
    }] } },
  }));
  assert.match(messages[0].content, /why this being, why here, why now/i);
  assert.match(messages[1].content, /"world_state":\["night-court\|faction\|hidden\|Night Court/);
  assert.doesNotMatch(messages[1].content, /Private cause should not be forwarded/);
  assert.equal(isSupernaturalProfileQuery("How do vampires relate to the Fallen?"), true);
  assert.equal(isSupernaturalProfileQuery("I search the room for a clue."), false);
  assert.equal(isLivingWorldGuidanceQuery("How often should a vampire appear?"), true);
  assert.equal(isLivingWorldGuidanceQuery("How common are random supernatural encounters?"), true);
  assert.equal(isOocOnlyTurnText("(OOC: Is there a local vampire court?)"), true);
  assert.equal(isOocOnlyTurnText("I look for the source of the rumor."), false);
});

test("Storyteller chooses whether to roll and honors direct roll requests without asking the player to choose", () => {
  const messages = makeProviderMessages(turnRequest());
  assert.match(messages[0].content, /You decide whether each player action needs a roll/i);
  assert.match(messages[0].content, /Do not turn the roll\/no-roll decision back on the player/i);
  assert.match(messages[0].content, /If they ask “What do I roll\?” or “Do I have to roll\?”/);
  assert.match(messages[0].content, /If they explicitly say “I want to roll”/);
  assert.match(messages[0].content, /quiet approach where being noticed matters.*Dexterity \+ Stealth/s);
  assert.match(messages[0].content, /Request one NPC roll first/);
  assert.match(messages[0].content, /Apply soak to damage from any source, not only weapon attacks/);
  assert.match(messages[0].content, /do not repeat the same OOC caveat in both narration and clarification_prompt/);
  assert.match(messages[0].content, /Never ask the player to paste, retrieve, quote, or provide a rulebook passage/);
  assert.match(messages[0].content, /For a declared attempt to reap Faith, use the Reaping Faith procedure/);
});

test("active combat context and private NPC resources are supplied without narrating their mechanics", () => {
  const messages = makeProviderMessages(turnRequest({
    session: {
      id: "session-1",
      turn_status: "awaiting_player_action",
      pending_roll: null,
      combat: {
        status: "active",
        round: 2,
        objective: "Keep the archive secure.",
        player_initiative_total: 12,
        participants: [{
          participant_id: "guard-one", npc_id: null, name: "The guard", side: "opponent", persistence: "encounter",
          base_profile_ref: null, initiative_rating: 4, initiative_total: 9,
          traits: [{ name: "Firearms", rating: 2 }], health_marks: ["bashing", "none", "none", "none", "none", "none", "none"],
          faith_current: null, faith_max: null, willpower_current: 3, willpower_max: 4,
          ammunition: [{ weapon: "pistol", current: 5, max: 6 }], conditions: [], position: "Behind the desk", status: "active",
        }],
      },
    },
  }));
  assert.match(messages[0].content, /Do not reveal NPC statblocks, resource totals, initiative values, dice pools, die faces/);
  assert.match(messages[0].content, /Active combat remains mechanically strict/);
  assert.match(messages[1].content, /"status":"active"/);
  assert.match(messages[1].content, /"willpower_current":3/);
  assert.match(messages[1].content, /"player_initiative_total":12/);
});

test("Storyteller can reuse NPC statblocks for original characters and deepen NPC portrayal", () => {
  const messages = makeProviderMessages(turnRequest());
  assert.match(messages[0].content, /reusable \*\*mechanical kit\*\*/);
  assert.match(messages[0].content, /transplant or adapt its Traits, powers, and resource ratings for a wholly original NPC/);
  assert.match(messages[0].content, /cite that retrieved file in base_profile_ref/);
  assert.match(messages[0].content, /an immediate want, a pressure or fear/);
  assert.match(messages[0].content, /distinct speech rhythms and priorities/);
});

test("Lore roll follow-ups retain the prior Torment evocation context and retrieve NPC soak rules", async () => {
  const context = loreResolutionContext(turnRequest({
    type: "roll_result",
    text: "4 successes",
    session: {
      pending_roll: { reason: "Resolve Lore of Awakening 2: Cleanse, using its Torment effect." },
      recent_messages: [
        { role: "player", text: "I use Lore of Awakening 2: Cleanse on Nico, deliberately choosing the Torment version." },
      ],
    },
  }));
  assert.match(context, /Lore of Awakening 2: Cleanse/);
  assert.match(context, /Torment version/);

  const sources = await retrieveTormentSoakSupport();
  const damageTypes = sources.find((source) => source.section.includes("Damage Types"));
  const soak = sources.find((source) => source.section.includes("Soak"));
  assert.ok(damageTypes, `missing damage type rules: ${sources.map((source) => source.section).join(", ")}`);
  assert.ok(/bashing/i.test(damageTypes.text));
  assert.ok(soak, `missing soak rules: ${sources.map((source) => source.section).join(", ")}`);
  assert.match(soak.text, /Stamina/);
  assert.match(soak.text, /difficulty 6/i);
});

test("firearm actions after initiative use the attack rules instead of claiming retrieval failed", () => {
  const messages = makeProviderMessages(turnRequest());
  assert.match(messages[0].content, /After an initiative result, continue with the already declared combat action/);
  assert.match(messages[0].content, /For a declared firearm shot, use the supplied ranged attack procedure and weapon chart/);
  assert.match(messages[0].content, /choose and state a plausible weapon consistent with the scene/);
});

test("a false missing-rules claim is retried when relevant passages were retrieved", () => {
  const response = modelResponse({
    narration: "I can't resolve the shot because the supplied references don't include the firearm attack procedure or weapon table.",
    clarification_prompt: "(OOC: Please provide those rules.)",
  });
  const turn = turnRequest({ retrievedSources: [
    { file: "knowledge/core_rules/04_combat.md", section: "Stage Two: Attack", page: "237-238", text: "Ranged guns: Dexterity + Firearms." },
    { file: "knowledge/core_rules/04_combat.md", section: "Ranged Weapons", page: "245", text: "Pistol damage and range table." },
  ] });
  assert.equal(shouldRetryForMissingRules(response, turn), true);
  assert.equal(shouldRetryForMissingRules(response, turnRequest()), false);
  const correction = sourceRecoveryInstruction(turn);
  assert.match(correction, /Stage Two: Attack/);
  assert.match(correction, /Ranged Weapons/);
  assert.match(correction, /Do not claim an included rule is missing/);
});

test("Storyteller context receives approved narrative fields and Apocalyptic Form details only", () => {
  const messages = makeProviderMessages(turnRequest({
    character: {
      fallen_name: "Ariadne",
      host_name: "Mara",
      host_age: "34",
      fallen_backstory: "Fallen backstory only.",
      host_backstory: "Host backstory only.",
      host_physical_description: "A night-shift nurse.",
      apocalyptic_form: {
        visage: "Visage of the Flames",
        low_torment_description: "Golden skin, bright as a furnace.",
        high_torment_description: "Black smoke skin and ember-red eyes.",
        low_torment_abilities: ["Immunity to Fire"],
        high_torment_abilities: ["Claws/Teeth"],
      },
      house: "PRIVATE HOUSE VALUE",
      faction: "PRIVATE FACTION VALUE",
      attributes: { Strength: 5 },
      haven: "PRIVATE HAVEN VALUE",
      merits: ["Acute Sense", { name: "SECRET COST" }],
      flaws: ["Nightmares"],
    },
  }));
  assert.match(messages[0].content, /supplied Apocalyptic Form Visage, low\/high-Torment descriptions, and ability names/);
  for (const allowed of ["Ariadne", "Mara", "34", "Fallen backstory only.", "Host backstory only.", "A night-shift nurse.", "Visage of the Flames", "Golden skin, bright as a furnace.", "Black smoke skin and ember-red eyes.", "Immunity to Fire", "Claws/Teeth"]) {
    assert.ok(messages[1].content.includes(allowed), `expected approved field ${allowed}`);
  }
  assert.ok(messages[1].content.includes('"merits":["Acute Sense"]'));
  assert.ok(messages[1].content.includes('"flaws":["Nightmares"]'));
  for (const excluded of ["PRIVATE HOUSE VALUE", "PRIVATE FACTION VALUE", "PRIVATE HAVEN VALUE", "SECRET COST", "Strength"]) {
    assert.equal(messages[1].content.includes(excluded), false, `unexpected private sheet value ${excluded}`);
  }
});

test("validates NPC rolls as backend-resolved requests and never as player rolls", () => {
  const npcRequest = {
    actor: "npc",
    npc_name: "The guard",
    roll_type: "dice_pool",
    pool: "Perception + Subterfuge",
    attribute: "Perception",
    ability: "Subterfuge",
    dice_count: 5,
    difficulty: 7,
    reason: "The guard searches the corridor for the intruder.",
    modifiers: [],
    initiative_rating: null,
  };
  const normalized = validateAndNormalizeResponse(modelResponse({
    turn_status: "resolving_npc_roll",
    roll_requests: [npcRequest],
  }), turnRequest());
  assert.equal(normalized.turn_status, "resolving_npc_roll");
  assert.equal(normalized.roll_requests[0].actor, "npc");
  assert.equal(normalized.roll_requests[0].dice_count, 5);
  assert.throws(() => validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_roll",
    roll_requests: [npcRequest],
  }), turnRequest()), /NPC rolls are resolved by the Storyteller backend/);
  assert.throws(() => validateAndNormalizeResponse(modelResponse({
    turn_status: "resolving_npc_roll",
    roll_requests: [{ ...npcRequest, dice_count: 0 }],
  }), turnRequest()), /dice count from 1 to 30/);
});

test("backend NPC dice roller applies successes, cancellations, failures and botches", () => {
  const request = {
    npc_name: "The guard",
    roll_type: "dice_pool",
    pool: "Perception + Subterfuge",
    dice_count: 4,
    difficulty: 7,
    reason: "Search the corridor.",
    initiative_rating: null,
  };
  const success = rollNpcDice(request, (() => {
    const values = [10, 7, 4, 1];
    return () => values.shift();
  })());
  assert.deepEqual(success.dice, [10, 7, 4, 1]);
  assert.equal(success.successes, 1);
  assert.equal(success.outcome, "success");

  const canceled = rollNpcDice({ ...request, dice_count: 3 }, (() => {
    const values = [7, 1, 2];
    return () => values.shift();
  })());
  assert.equal(canceled.successes, 0);
  assert.equal(canceled.outcome, "failure");

  const botch = rollNpcDice({ ...request, dice_count: 3 }, (() => {
    const values = [1, 1, 4];
    return () => values.shift();
  })());
  assert.equal(botch.successes, 0);
  assert.equal(botch.outcome, "botch");
});

test("automatically rolls an NPC request and gives the actual result to the next Storyteller call", async () => {
  const npcRequest = {
    actor: "npc",
    npc_name: "The guard",
    roll_type: "dice_pool",
    pool: "Perception + Subterfuge",
    dice_count: 3,
    difficulty: 7,
    reason: "Search the corridor.",
    initiative_rating: null,
  };
  const turn = turnRequest();
  const seenNpcResults = [];
  let calls = 0;
  const final = await resolveNpcRollSequence(turn, async (context) => {
    calls += 1;
    seenNpcResults.push(context.npcRollResults.map((result) => ({ ...result })));
    if (calls === 1) return { turn_status: "resolving_npc_roll", roll_requests: [npcRequest] };
    return {
      turn_status: "awaiting_player_action",
      narration: `The guard's search turns up nothing (${context.npcRollResults[0].successes} successes).`,
      roll_requests: [],
    };
  }, (request) => rollNpcDice(request, (() => {
    const values = [10, 8, 1];
    return () => values.shift();
  })()));

  assert.equal(calls, 2);
  assert.deepEqual(seenNpcResults[0], []);
  assert.equal(seenNpcResults[1][0].npc_name, "The guard");
  assert.deepEqual(seenNpcResults[1][0].dice, [10, 8, 1]);
  assert.equal(final.npc_rolls[0].successes, 1);
  assert.match(final.narration, /1 successes/);
});

test("stops a model that keeps requesting NPC rolls instead of resolving", async () => {
  const npcRequest = {
    npc_name: "Guard",
    roll_type: "dice_pool",
    pool: "Perception + Alertness",
    dice_count: 1,
    difficulty: 6,
    reason: "Search.",
    initiative_rating: null,
  };
  await assert.rejects(() => resolveNpcRollSequence(turnRequest(), async () => ({
    turn_status: "resolving_npc_roll",
    roll_requests: [npcRequest],
  }), () => ({ roll_type: "dice_pool", npc_name: "Guard", pool: npcRequest.pool, dice_count: 1, difficulty: 6, dice: [1], successes: 0, outcome: "botch" })), /too many consecutive NPC rolls/);
});

test("Storyteller instructions assign player and NPC rolls to the correct roller", () => {
  const messages = makeProviderMessages(turnRequest());
  assert.match(messages[0].content, /Player-character rolls are manual/);
  assert.match(messages[0].content, /The application, not you or the player, rolls NPC dice/);
  assert.match(messages[0].content, /Never fabricate a dice result/);
  assert.match(messages[0].content, /Do not ask the player to provide rules or source passages/);
  assert.match(messages[0].content, /use its individual entry from the Merits and Flaws reference/);
  assert.match(messages[0].content, /Never claim the individual rule is missing if its entry is supplied/);
  assert.match(messages[0].content, /choose a plausible value consistent with the scene/);
  assert.match(messages[0].content, /Tackle and Clinch\/Grapple are distinct maneuvers/);
  assert.match(messages[0].content, /Normal difficulty uses the default difficulty 6/);
  assert.match(messages[0].content, /apply the matching maneuver and weapon-table entry/);
  assert.match(messages[0].content, /weapon damage rating \+ attack successes beyond the first/);
  assert.match(messages[0].content, /request that damage roll at difficulty 6/);
  assert.match(messages[0].content, /use the retrieved Soak section instead of asking the player which rule applies/);
  assert.match(messages[0].content, /do not ask for the player's numeric Stamina rating or full character sheet/);
  assert.match(messages[0].content, /NPCs are wholly under your control/);
  assert.match(messages[0].content, /never ask the player to choose a retcon, excuse, or NPC action/);
  assert.match(messages[0].content, /Write vivid scene prose, not a bare event log/);
});

test("Storyteller context preserves recent NPC item transfers for continuity", () => {
  const messages = makeProviderMessages(turnRequest({
    session: {
      id: "session-1",
      turn_status: "awaiting_player_action",
      pending_roll: null,
      recent_messages: [
        { role: "storyteller", type: "narration", text: "The hitman's pistol skids across the floor." },
        { role: "player", type: "action", text: "Zariel snatches the pistol and fires it at the hitman." },
      ],
    },
  }));

  assert.match(messages[1].content, /Zariel snatches the pistol and fires it at the hitman/);
  assert.match(messages[0].content, /an item taken, handed over, dropped, lost, broken, or spent does not remain with its previous possessor/);
});

test("Storyteller instructions distinguish OOC parentheticals from quoted character dialogue", () => {
  const messages = makeProviderMessages(turnRequest({
    text: 'I smile at the officer and say, "I have no idea." (I want to convince them that I am innocent, what do I roll?)',
  }));
  assert.match(messages[0].content, /text inside parentheses as out-of-character \(OOC\)/);
  assert.match(messages[0].content, /text inside quotation marks as in-character spoken dialogue/);
  assert.match(messages[0].content, /all spoken character dialogue \(including NPC speech\) in quotation marks/);
  assert.match(messages[0].content, /put every OOC\/table-facing comment.*in parentheses/s);
  assert.match(messages[0].content, /This applies to the narration field and clarification_prompt/);
  assert.match(messages[0].content, /A directly hostile action with immediate risk of retaliation.*begin initiative/s);
  assert.match(messages[0].content, /do not ask them to reconfirm that NPC as the target/);
  assert.match(messages[1].content, /I have no idea/);
  assert.match(messages[1].content, /what do I roll/);
});

test("clarification prompts are normalized as parenthesized OOC replies", () => {
  const response = validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_clarification",
    narration: "The hitman is startled, and the immediate confrontation could become a fight.",
    clarification_prompt: "Are you deliberately choosing the high-Torment effect?",
  }), turnRequest());
  assert.equal(response.clarification_prompt, "(OOC: Are you deliberately choosing the high-Torment effect?)");

  const alreadyFormatted = validateAndNormalizeResponse(modelResponse({
    turn_status: "awaiting_clarification",
    clarification_prompt: "(OOC: Which target are you applying it to?)",
  }), turnRequest());
  assert.equal(alreadyFormatted.clarification_prompt, "(OOC: Which target are you applying it to?)");
});

test("Storyteller follows the established campaign tone instead of asking the player to choose one", () => {
  const messages = makeProviderMessages(turnRequest({ campaign: { tone: "Noir vendetta" } }));
  assert.match(messages[0].content, /Honor campaign\.tone as the established style/);
  assert.match(messages[0].content, /the selected seed's built-in tone is fixed/);
  assert.match(messages[1].content, /"tone":"Noir vendetta"/);
});

test("supplies actual backend NPC dice results to the next model call", () => {
  const messages = makeProviderMessages(turnRequest({
    npcRollResults: [{
      npc_name: "The guard",
      roll_type: "dice_pool",
      pool: "Perception + Subterfuge",
      dice_count: 4,
      difficulty: 7,
      dice: [10, 7, 4, 1],
      successes: 1,
      ones: 1,
      outcome: "success",
      initiative_rating: null,
    }],
  }));
  assert.match(messages[1].content, /"npc_name":"The guard"/);
  assert.match(messages[1].content, /"dice":\[10,7,4,1\]/);
  assert.match(messages[1].content, /"successes":1/);
});

test("supplies Campaign Bible facts to the Storyteller as durable campaign context", () => {
  const messages = makeProviderMessages(turnRequest({
    campaign: {
      setting: "Los Angeles, City of Angels",
      campaign_year: 2027,
      devil_night_year: 2017,
      month_unresolved: true,
      campaign_bible: {
        summary: "The guard is tied to the courthouse cult.",
        active_story: { id: "story-1", title: "The Missing Ledger", summary: "The current arc follows a missing courthouse ledger." },
        established_facts: ["The archive entrance is on the south side."],
        world_notes: "Cult influence reaches the night shift.",
        persistent_threads: ["Identify the guard's patron."],
      },
    },
    session: {
      id: "session-1",
      turn_status: "awaiting_player_action",
      pending_roll: null,
      summary: "The group entered the courthouse.",
      scene_summary: "The party is questioning the night guard.",
      retrieved_memories: [{ title: "Earlier clue", text: "A blood sigil marked the ledger room." }],
    },
  }));
  assert.match(messages[1].content, /The guard is tied to the courthouse cult/);
  assert.match(messages[1].content, /missing courthouse ledger/);
  assert.match(messages[1].content, /blood sigil marked the ledger room/);
  assert.match(messages[1].content, /The party is questioning the night guard/);
  assert.match(messages[1].content, /The archive entrance is on the south side/);
  assert.match(messages[1].content, /Identify the guard's patron/);
  assert.match(messages[1].content, /"campaign_year":2027/);
  assert.match(messages[1].content, /"devil_night_year":2017/);
  assert.match(messages[1].content, /"title":"The Missing Ledger"/);
  assert.match(messages[0].content, /In a City of Angels campaign, campaign\.devil_night_year and campaign\.campaign_year are explicit/);
  assert.match(messages[0].content, /conclude only when its central conflict has reached a meaningful resolution/);
  assert.match(messages[0].content, /total 5–9/);
});

test("normalizes automatic scene and chapter recaps separately from durable review proposals", () => {
  const response = validateAndNormalizeResponse(modelResponse({
    memory_updates: {
      scene_summary: "The guard admitted he saw someone leave through the south door.",
      chapter_summary: "The party questioned the guard and learned someone used the south door.",
      new_facts: [],
      unresolved_events: [],
    },
  }), turnRequest());
  assert.equal(response.memory_updates.scene_summary, "The guard admitted he saw someone leave through the south door.");
  assert.equal(response.memory_updates.chapter_summary, "The party questioned the guard and learned someone used the south door.");
  assert.deepEqual(response.memory_updates.new_facts, []);
});

test("validates typed NPC overlay proposals and requires evidence for stat changes", () => {
  const created = validateNpcUpdate({
    npc_id: null,
    npc_name: "Elena Marrow",
    update_type: "new_npc",
    title: "Elena Marrow, a nervous archivist",
    description: "An archivist who keeps the courthouse basement records.",
    reason: "The player's investigation brought her into the scene.",
    change: null,
    value: null,
    stat_name: null,
    stat_value: null,
    base_profile_ref: null,
  });
  assert.equal(created.npc_id, "elena-marrow");

  const development = validateNpcUpdate({
    npc_id: "lenora-shaw",
    npc_name: "Lenora Shaw",
    update_type: "development",
    title: "Lenora reacts to Zariel",
    description: "Lenora raises her pistol when Zariel awakens.",
    reason: "His sudden return shocks her.",
    change: null,
    value: null,
    stat_name: null,
    stat_value: null,
    base_profile_ref: null,
  }, [], { knownNpcNames: new Set(["lenora-shaw"]) });
  assert.equal(development.value, "Lenora raises her pistol when Zariel awakens.");

  assert.throws(() => validateNpcUpdate({
    npc_id: "elena-marrow",
    npc_name: "Elena Marrow",
    update_type: "stat_change",
    title: "Change Elena's Investigation rating",
    description: "Her expertise becomes apparent.",
    reason: "An unsupported rating change.",
    change: null,
    value: null,
    stat_name: "Investigation",
    stat_value: 15,
    base_profile_ref: null,
  }), /rating from 0 to 10/);
  assert.throws(() => validateNpcUpdate({
    npc_id: "elena-marrow",
    npc_name: "Elena Marrow",
    update_type: "knowledge",
    title: "New knowledge",
    description: "She learns a secret.",
    reason: "It happened.",
    change: null,
    value: "The guard changed shifts.",
    stat_name: null,
    stat_value: null,
    base_profile_ref: null,
  }), /unsupported update type/);
});

test("validates immutable NPC source-profile references and normalizes proposal IDs", () => {
  const source = {
    file: "knowledge/npcs/earthbound_profiles/ix_tab.md",
    content_type: "npc_profile",
  };
  const response = validateAndNormalizeResponse(modelResponse({
    npc_updates: [{
      npc_id: null,
      npc_name: "Ix Tab",
      update_type: "development",
      title: "Ix Tab's cult shifts its focus",
      description: "The cult begins watching the museum's night staff.",
      reason: "The characters disturbed the reliquary.",
      change: null,
      value: "Her followers are monitoring the museum's night staff.",
      stat_name: null,
      stat_value: null,
      base_profile_ref: source.file,
    }],
  }), turnRequest({ retrievedSources: [source] }));
  assert.equal(response.npc_updates[0].npc_id, "ix-tab");
  assert.equal(response.npc_updates[0].base_profile_ref, source.file);

  const template = {
    file: "knowledge/npcs/thrall_templates/athletic_specialist.md",
    content_type: "npc_template",
  };
  const originalNpc = validateAndNormalizeResponse(modelResponse({
    npc_updates: [{
      npc_id: null,
      npc_name: "Mara Venn",
      update_type: "new_npc",
      title: "Mara Venn introduced",
      description: "A newly invented pact-thrall using the athletic-specialist Trait package.",
      reason: "She is introduced as an original antagonist using a retrieved template.",
      change: null,
      value: null,
      stat_name: null,
      stat_value: null,
      base_profile_ref: template.file,
    }],
  }), turnRequest({ retrievedSources: [template] }));
  assert.equal(originalNpc.npc_updates[0].npc_id, "mara-venn");
  assert.equal(originalNpc.npc_updates[0].base_profile_ref, template.file);

  assert.throws(() => validateAndNormalizeResponse(modelResponse({
    npc_updates: [{
      npc_id: null,
      npc_name: "Ix Tab",
      update_type: "development",
      title: "Update",
      description: "A change.",
      reason: "A reason.",
      change: null,
      value: "A change.",
      stat_name: null,
      stat_value: null,
      base_profile_ref: "knowledge/npcs/not-retrieved.md",
    }],
  }), turnRequest()), /match a retrieved NPC source profile/);
});

test("validates existing NPC IDs and permits a new NPC's first-turn overlay events", () => {
  const newNpc = {
    npc_id: null,
    npc_name: "Elena Marrow",
    update_type: "new_npc",
    title: "Elena Marrow introduced",
    description: "A courthouse archivist who works nights.",
    reason: "She entered the scene and may recur.",
    change: null,
    value: null,
    stat_name: null,
    stat_value: null,
    base_profile_ref: null,
  };
  const privateKnowledge = {
    npc_id: "elena-marrow",
    npc_name: "Elena Marrow",
    update_type: "npc_knowledge",
    title: "Elena's private knowledge",
    description: "She knows the guard's actual employer.",
    reason: "Her employment gives her this information.",
    change: null,
    value: "The guard works for the cult.",
    stat_name: null,
    stat_value: null,
    base_profile_ref: null,
  };
  const response = validateAndNormalizeResponse(modelResponse({ npc_updates: [newNpc, privateKnowledge] }), turnRequest());
  assert.equal(response.npc_updates[0].npc_id, "elena-marrow");
  assert.equal(response.npc_updates[1].npc_id, "elena-marrow");

  assert.throws(() => validateAndNormalizeResponse(modelResponse({
    npc_updates: [{
      ...privateKnowledge,
      npc_id: "unknown-ghost",
      npc_name: "An Unmentioned Ghost",
    }],
  }), turnRequest()), /existing campaign NPC, a named NPC in the current context, or a retrieved source profile/);
});

test("supplies campaign NPC overlays with private knowledge kept separate", () => {
  const messages = makeProviderMessages(turnRequest({
    campaign: {
      npc_overlays: [{
        npc_id: "elena-marrow",
        name: "Elena Marrow",
        current_attitude: "Wary",
        npc_knowledge: ["The guard is paid by the cult."],
        player_discoveries: ["Elena is an archivist."],
      }],
    },
  }));
  assert.match(messages[1].content, /The guard is paid by the cult/);
  assert.match(messages[0].content, /Do not reveal npc_knowledge in narration/);
});
