"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const cases = require("./retrieval_questions.json").cases;
const { retrieveKnowledge, retrieveCharacterMeritFlawSupport, retrieveNamedLoreSupport, retrieveFaithSourceSupport, retrieveSummoningBindingSupport, retrieveApocalypticFormSupport, retrieveReapingSupport, retrieveFirearmAttackSupport, isApocalypticFormQuery, isFirearmAttackQuery, faithSystemIntents, isNamedLoreQuery, setEmbeddingGeneratorForTests, resetIndexForTests } = require("../knowledge-retrieval.js");
const { makeRetrievalQuery, isSupernaturalProfileQuery, isLivingWorldGuidanceQuery } = require("../server.js");

function pageNumbers(value) {
  const pages = new Set();
  for (const match of String(value || "").matchAll(/(\d+)(?:\s*[-–]\s*(\d+))?/g)) {
    const first = Number(match[1]);
    const last = Number(match[2] || match[1]);
    if (last - first > 1000) continue;
    for (let page = first; page <= last; page += 1) pages.add(page);
  }
  return pages;
}

test("retrieval returns grounded, attributed chunks for a focused mechanics query", async () => {
  const results = await retrieveKnowledge("How do 1s cancel successes, and when is a roll a botch rather than a failure?");
  assert.ok(results.length > 0);
  assert.equal(results[0].file, "knowledge/core_rules/03_dice_mechanics.md");
  assert.ok(results[0].page);
  assert.ok(results[0].section);
  assert.ok(results[0].excerpt);
  assert.ok(results.every((source) => source.file.startsWith("knowledge/")));
});

test("combat-mode queries retrieve application lifecycle and resource guidance", async () => {
  const results = await retrieveKnowledge("When should the Storyteller enter or end combat mode, and how should NPC Health, dice pools, and Faith be tracked?");
  const procedure = results.find((source) => source.file === "knowledge/app_procedures/combat_mode.md");
  assert.ok(procedure, `missing combat-mode procedure: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.equal(procedure.content_type, "application_procedure");
  assert.match(procedure.text, /Trait ratings.*distinct from spendable resources/i);
  assert.match(procedure.text, /Do not silently restore Health, Faith, Willpower/i);
});

test("Companion supernatural profiles retrieve the four crossover NPC toolkits", async () => {
  const results = await retrieveKnowledge("Vampire werewolf mage imbued encounters powers relations to Fallen stat profiles", {
    limit: 6,
    maxPerFile: 5,
    minimumScore: 0,
    filePrefix: "knowledge/npcs/supernatural_profiles.md",
  });
  assert.ok(results.length >= 4);
  assert.ok(results.every((source) => source.file === "knowledge/npcs/supernatural_profiles.md"));
  assert.ok(results.every((source) => source.information_scope === "storyteller_only"));
  assert.ok(results.some((source) => /Vampires/.test(source.section)));
  assert.ok(results.some((source) => /Werewolves/.test(source.section)));
  assert.ok(results.some((source) => /Mages/.test(source.section)));
  assert.ok(results.some((source) => /imbued/.test(source.section)));
  assert.equal(isSupernaturalProfileQuery("What powers do werewolves have?"), true);
  assert.equal(isLivingWorldGuidanceQuery("Should a vampire be a random encounter?"), true);
  const procedure = await retrieveKnowledge("Should a vampire be a random encounter?", {
    limit: 2, maxPerFile: 1, minimumScore: 0, filePrefix: "knowledge/app_procedures/living_world.md",
  });
  assert.ok(procedure.some((source) => /causal|plausible cause/i.test(source.text)));
});

test("Player's Guide Merits and Flaws retrieve concise sourced entries by name", async () => {
  const results = await retrieveKnowledge("What does the Great Liar Merit do?");
  const entry = results.find((source) => source.file === "knowledge/core_rules/merits_and_flaws.md" && /Great Liar/.test(source.section));
  assert.ok(entry, `missing Great Liar entry: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(entry.text, /Social rolls involving deception/i);
  assert.match(entry.page, /80/);
  assert.equal(entry.content_type, "rules");
});

test("a listed Merit or Flaw gets its individual entry even when the turn asks broadly about the reference", async () => {
  const entries = await retrieveCharacterMeritFlawSupport(["Angelic Aura"], "Please check the Merits and Flaws again.");
  const aura = entries.find((source) => /Angelic Aura/.test(source.section));
  assert.ok(aura, `missing individual Angelic Aura entry: ${entries.map((source) => source.section).join("; ")}`);
  assert.match(aura.text, /1-point Merit/i);
  assert.match(aura.text, /Charisma and Appearance rolls with mortals by 1/i);
  assert.match(aura.page, /76/);
});

test("retrieval query includes current Merit and Flaw names to find relevant rules", () => {
  const query = makeRetrievalQuery({
    text: "I try to identify the sound in the dark.",
    character: { merits: ["Acute Sense"], flaws: ["Poor Night Vision"] },
    session: { recent_messages: [], scene_state: "" },
    campaign: {},
  });
  assert.match(query, /Acute Sense/);
  assert.match(query, /Poor Night Vision/);
});

test("retrieval query includes only the character's form lookup key and listed abilities", () => {
  const query = makeRetrievalQuery({
    text: "I reveal my true form.",
    character: {
      apocalyptic_form: {
        visage: "Nusku, Visage of the Flames",
        low_torment_abilities: ["Immunity to Fire"],
        high_torment_abilities: ["Claws/Teeth"],
      },
    },
    session: { recent_messages: [], scene_state: "" },
    campaign: {},
  });
  assert.match(query, /Character Apocalyptic Form Visage: Nusku, Visage of the Flames/);
  assert.match(query, /Character Apocalyptic Form abilities: Immunity to Fire, Claws\/Teeth/);
});

test("retrieval distinguishes the requested dot-level within a Lore file", async () => {
  const firstDot = await retrieveKnowledge("What would I need to roll for Lore of the Firmament 1?");
  const firmament = firstDot.find((source) => source.file === "knowledge/core_rules/lores/firmament.md");
  assert.ok(firmament, "expected the specific Firmament Lore file");
  assert.match(firmament.section, /Remote Viewing/);
  assert.match(firmament.text, /Pool:\*\* Perception \+ Empathy/);

  const thirdDot = await retrieveKnowledge("What is the roll for the third-dot Firmament evocation?");
  const thirdDotFirmament = thirdDot.find((source) => source.file === "knowledge/core_rules/lores/firmament.md");
  assert.ok(thirdDotFirmament);
  assert.match(thirdDotFirmament.section, /Mouth of the Damned/);
  assert.match(thirdDotFirmament.text, /Pool:\*\* Manipulation \+ Leadership/);
});

test("named-Lore routing recognizes both core and Earthbound paths without treating generic Lore questions as specific", () => {
  assert.equal(isNamedLoreQuery("Lore of Awakening 3: Heal"), true);
  assert.equal(isNamedLoreQuery("Lore of the Winds"), true);
  assert.equal(isNamedLoreQuery("Lore of Chaos"), true);
  assert.equal(isNamedLoreQuery("Which Lores belong to each House?"), false);
});

test("common one-character typos are repaired for Lore, Faith, and firearm intent routing", () => {
  assert.equal(isNamedLoreQuery("What does Lore of Awakning 3 do?"), true);
  assert.ok(faithSystemIntents("I reapng Faith from the mortal.").has("reaping"));
  assert.equal(isFirearmAttackQuery("I shood the gun in his forehead."), true);
});

test("apocalyptic-form activation retrieves its Faith roll and high-Torment rules directly", async () => {
  const query = "I want my character to activate his apocalyptic form High Torment";
  assert.equal(isApocalypticFormQuery(query), true);
  assert.equal(isApocalypticFormQuery("I reveal my true form."), true);
  assert.equal(isApocalypticFormQuery("I manifest my Visage."), true);
  assert.equal(isApocalypticFormQuery("What abilities does my form grant?"), true);

  const sources = await retrieveApocalypticFormSupport(query, "Nusku, Visage of the Flames");
  const activation = sources.find((source) => source.section.startsWith("The Apocalyptic Form") && !source.section.includes(" / "));
  const torment = sources.find((source) => /Form powers and Torment thresholds/.test(source.section));
  const visage = sources.find((source) => source.file === "knowledge/core_rules/lores/flame.md" && /Apocalyptic Form/.test(source.section));
  assert.ok(activation, `missing activation procedure: ${sources.map((source) => source.section).join("; ")}`);
  assert.match(activation.text, /current Faith pool.*difficulty \*\*6\*\*/i);
  assert.match(activation.text, /spend \*\*1 point of Faith\*\*/);
  assert.ok(torment, `missing Torment thresholds: ${sources.map((source) => source.section).join("; ")}`);
  assert.match(torment.text, /permanent Torment 6 or less/);
  assert.ok(visage, `missing selected Visage abilities: ${sources.map((source) => source.file).join("; ")}`);
  assert.match(visage.text, /Shroud of Flames/);
  assert.match(visage.text, /Claws\/Teeth/);
});

test("local semantic concept vectors retrieve rules from paraphrases without exact rulebook keywords", async () => {
  const initiative = await retrieveKnowledge("Who goes first?");
  assert.ok(initiative.some((source) => source.file === "knowledge/core_rules/04_combat.md" && /Stage One: Initiative/.test(source.section)));

  const reaping = await retrieveKnowledge("I take belief from a human to fuel my power.");
  assert.ok(reaping.some((source) => source.file === "knowledge/core_rules/10_faith_thralls_and_rituals.md" && /Reaping Faith/.test(source.section)));
});

test("dense embedding candidates are combined with BM25 and reranked", async () => {
  setEmbeddingGeneratorForTests(async (texts) => texts.map((text) => {
    const matchesFaithConcept = /spiritual conviction|reaping|reap faith/i.test(text);
    return Float32Array.from(matchesFaithConcept ? [1, 0] : [0, 1]);
  }));
  try {
    const results = await retrieveKnowledge("I draw spiritual conviction from an ordinary person.");
    const reaping = results.find((source) => source.file === "knowledge/core_rules/10_faith_thralls_and_rituals.md" && /Reaping Faith/.test(source.section));
    assert.ok(reaping, `dense candidates failed to surface reaping rules: ${results.map((source) => `${source.file} — ${source.section} (${source.score})`).join("; ")}`);
  } finally {
    setEmbeddingGeneratorForTests(null);
    resetIndexForTests();
  }
});

test("a named Torment Lore query retrieves its exact evocation, Torment framework, and combat context", async () => {
  const query = makeRetrievalQuery({
    type: "player_action",
    text: "I intend to use Lore of Awakening 3 — Heal. It is the Torment version. Do we start combat now?",
    session: {
      scene_state: "The hitman is startled and within arm's reach; Baresco has both hands on his head.",
      recent_messages: [
        { role: "player", text: "Botch." },
        { role: "storyteller", text: "He stumbled into the hitman after a quiet approach." },
        { role: "player", text: "Earlier I was looking for a weapon and asked about Perception and Alertness." },
      ],
    },
  });
  const results = await retrieveKnowledge(query, { limit: 6, maxPerFile: 2 });
  const heal = results.find((source) => source.file === "knowledge/core_rules/lores/awakening.md" && /Heal/.test(source.section));
  const torment = results.find((source) => source.file === "knowledge/core_rules/06_demonic_powers.md" && /Torment/i.test(source.section));
  const combat = results.find((source) => source.file === "knowledge/core_rules/04_combat.md" && /Types of Combat|Stage One: Initiative/.test(source.section));
  assert.ok(heal, `missing Awakening Heal: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(heal.text, /Stamina \+ Medicine/);
  assert.match(heal.text, /temporarily lowers the target's Stamina/i);
  assert.ok(torment, `missing general Torment procedure: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(torment.text, /one temporary point of Torment/);
  assert.ok(combat, `missing combat procedure: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);

  const focused = await retrieveNamedLoreSupport("I intend to use Lore of Awakening 3: Heal. It is the Torment version.");
  assert.ok(focused.some((source) => source.file === "knowledge/core_rules/lores/awakening.md" && /Heal/.test(source.section)));
  assert.ok(focused.some((source) => source.file === "knowledge/core_rules/06_demonic_powers.md" && /Torment/i.test(source.section)));
});

test("named Earthbound Lores route to their separate file tree and shared rules index", async () => {
  const query = makeRetrievalQuery({
    type: "player_action",
    text: "What does the third level of Lore of Chaos do, including its Torment effect?",
    session: { recent_messages: [], scene_state: "" },
  });
  const results = await retrieveKnowledge(query, { limit: 6, maxPerFile: 2 });
  assert.ok(results.some((source) => source.file === "knowledge/core_rules/earthbound_lores/chaos.md"),
    `missing the individual Earthbound Lore: ${results.map((source) => source.file).join(", ")}`);
  assert.ok(results.some((source) => source.file === "knowledge/core_rules/earthbound_lores/index.md"),
    `missing shared Earthbound Lore rules: ${results.map((source) => source.file).join(", ")}`);
  const focused = await retrieveNamedLoreSupport("What does the third level of Lore of Chaos do, including its Torment effect?");
  assert.ok(focused.some((source) => source.file === "knowledge/core_rules/earthbound_lores/chaos.md"));
  assert.ok(focused.some((source) => source.file === "knowledge/core_rules/earthbound_lores/index.md"));
});

test("reaping retrieval supplies the roll procedure, yield, and qualification despite unrelated recent context", async () => {
  const query = makeRetrievalQuery({
    type: "player_action",
    text: "I try to reap Faith from the mortal.",
    session: {
      scene_state: "A mortal is present.",
      recent_messages: [
        { role: "player", text: "I use Lore of Awakening 3: Heal, Torment version." },
        { role: "storyteller", text: "You are holding the hitman's head." },
      ],
    },
  });
  const ranked = await retrieveKnowledge(query, { limit: 6, maxPerFile: 4 });
  const procedure = ranked.find((source) => source.file === "knowledge/core_rules/10_faith_thralls_and_rituals.md" && /Procedure/.test(source.section));
  const yieldRule = ranked.find((source) => source.file === "knowledge/core_rules/10_faith_thralls_and_rituals.md" && /Yield/.test(source.section));
  assert.ok(procedure, `missing reaping procedure: ${ranked.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.ok(yieldRule, `missing reaping yield: ${ranked.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(procedure.text, /demon's Willpower[\s\S]*mortal's Willpower/i);
  assert.match(yieldRule.text, /Default: 1 Faith point[\s\S]*2 Faith points/);

  const focused = await retrieveReapingSupport("I try to reap Faith from the mortal.");
  assert.ok(focused.some((source) => /Procedure/.test(source.section)));
  assert.ok(focused.some((source) => /Yield/.test(source.section)));
  assert.ok(focused.some((source) => /What counts as an attempt/.test(source.section)));
});

test("common Faith-source wording routes to reaping, pact, and ravaging rules separately", async () => {
  assert.ok(faithSystemIntents("I want to steal Faith from this human.").has("reaping"));
  assert.ok(faithSystemIntents("I take belief from a human to fuel my power.").has("reaping"));
  assert.ok(faithSystemIntents("I make a bargain with a mortal for ongoing Faith.").has("pact"));
  assert.ok(faithSystemIntents("Drain my follower for bonus dice on an evocation.").has("ravaging"));

  const pact = await retrieveFaithSourceSupport("I make a bargain with a mortal for ongoing Faith.");
  assert.ok(pact.some((source) => /The pact/.test(source.section)));
  assert.ok(pact.some((source) => /Timing/.test(source.section)));

  const ravaging = await retrieveFaithSourceSupport("Drain my follower for bonus dice on an evocation.");
  assert.ok(ravaging.some((source) => /Bonus dice/.test(source.section)));
  assert.ok(ravaging.some((source) => /price the thralls pay/i.test(source.section)));

  const generalFaith = await retrieveFaithSourceSupport("How do I get more Faith from mortals?");
  assert.ok(generalFaith.some((source) => /Reaping Faith/.test(source.section)));
  assert.ok(generalFaith.some((source) => /Offered Faith/.test(source.section)));
});

test("retrieval finds the combat initiative rule and one-die formula", async () => {
  const results = await retrieveKnowledge("We are starting a fight. How do I roll initiative?");
  const combat = results.find((source) => source.file === "knowledge/core_rules/04_combat.md");
  assert.ok(combat, "expected combat initiative rules");
  assert.match(combat.text, /one die/);
  assert.match(combat.text, /Dexterity \+ Wits/);
});

test("semantic and intent reranking maps paraphrased act-order questions to initiative rules", async () => {
  const results = await retrieveKnowledge("Who goes first when the fight starts?");
  const initiative = results.find((source) => source.file === "knowledge/core_rules/04_combat.md" && /Stage One: Initiative/.test(source.section));
  assert.ok(initiative, `missing initiative order: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(initiative.text, /higher initiative rating goes first|one die/i);
});

test("a contextual search query retrieves sensory traits and general pool/difficulty rules", async () => {
  const query = makeRetrievalQuery({
    type: "player_action",
    text: "Zariel glances around, looking for a weapon. (What do I roll?)",
    session: {
      scene_state: "He is in a damp alley beside a dumpster; the hitman is a few paces away.",
      recent_messages: [
        { role: "player", text: "He was shot and has just risen in the alley." },
        { role: "storyteller", text: "The hitman has not turned around yet." },
      ],
    },
  });
  const results = await retrieveKnowledge(query, { limit: 6, maxPerFile: 2 });
  const perception = results.find((source) => source.file === "knowledge/core_rules/02_attributes_and_abilities.md" && /Mental \/ Perception/.test(source.section));
  const alertness = results.find((source) => source.file === "knowledge/core_rules/02_attributes_and_abilities.md" && /Talents \/ Alertness/.test(source.section));
  const pool = results.find((source) => source.file === "knowledge/core_rules/03_dice_mechanics.md" && /Ratings and Dice Pools/.test(source.section));
  const difficulty = results.find((source) => source.file === "knowledge/core_rules/03_dice_mechanics.md" && /^Difficulty$/.test(source.section));
  assert.ok(perception, `missing Perception search guidance: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(perception.text, /searching an area|finding things/i);
  assert.ok(alertness, `missing Alertness description: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.ok(pool, `missing general pool rule: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.ok(difficulty, `missing default difficulty rule: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
});

test("a new stealth action outranks stale search context and retrieves the Sneaking procedure", async () => {
  const query = makeRetrievalQuery({
    type: "player_action",
    text: "Zariel carefully picks up the wooden slat, then quietly walks towards the hitman.",
    session: {
      scene_state: "The hitman is a few paces away, turned away and talking on his phone.",
      recent_messages: [
        { role: "player", text: "I glance around, looking for a weapon. What do I roll?" },
        { role: "storyteller", text: "You spot a wooden slat by the dumpster." },
      ],
    },
  });
  const results = await retrieveKnowledge(query, { limit: 6, maxPerFile: 2 });
  const stealth = results.find((source) => source.file === "knowledge/core_rules/02_attributes_and_abilities.md" && /Skills \/ Stealth/.test(source.section));
  const sneaking = results.find((source) => source.file === "knowledge/core_rules/09_dramatic_feats.md" && /Sneaking/.test(source.section));
  assert.ok(stealth, `missing Stealth description: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(stealth.text, /Dexterity \+ Stealth/);
  assert.ok(sneaking, `missing Sneaking procedure: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(sneaking.text, /Perception \+ Alertness/);
  assert.match(sneaking.text, /usually 6/);
});

test("retrieval distinguishes the named Tackle maneuver from a Clinch/Grapple", async () => {
  const tackle = await retrieveKnowledge("I will tackle the guard. What roll and effects does Tackle use?");
  const tackleRules = tackle.find((source) => source.file === "knowledge/core_rules/04_combat.md" && /\*\*Tackle\.\*\*/.test(source.text));
  assert.ok(tackleRules, `missing Tackle procedure: ${tackle.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(tackleRules.text, /Strength \+ Brawl/);
  assert.match(tackleRules.text, /Dexterity \+ Athletics \(difficulty 7\)/);

  const grapple = await retrieveKnowledge("I changed my action: I want to grapple the guard. What is the Clinch procedure?");
  const clinchRules = grapple.find((source) => source.file === "knowledge/core_rules/04_combat.md" && /\*\*Clinch\.\*\*/.test(source.text));
  assert.ok(clinchRules, `missing Clinch/Grapple procedure: ${grapple.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(clinchRules.text, /resisted Strength \+ Brawl/);
});

test("retrieval resolves the combat-table term Normal through the default difficulty rule", async () => {
  const results = await retrieveKnowledge("The Clinch maneuver says Normal difficulty. What numeric difficulty does Normal mean?");
  const diceRule = results.find((source) => source.file === "knowledge/core_rules/03_dice_mechanics.md" && /default difficulty of any task is 6/.test(source.text));
  assert.ok(diceRule, `missing default difficulty rule: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(diceRule.page, /220/);
});

test("multi-part action questions retrieve simple, extended, resisted, and teamwork rules", async () => {
  const query = "How do simple, extended, resisted, and teamwork actions differ?";
  const results = await retrieveKnowledge(query, { limit: 6, maxPerFile: 4 });
  const rules = results.filter((source) => source.file === "knowledge/core_rules/03_dice_mechanics.md");
  const sections = rules.map((source) => `${source.section} (${source.score})`);
  assert.ok(rules.some((source) => /Simple/.test(source.text)), `missing simple action: ${sections.join("; ")}`);
  assert.ok(rules.some((source) => /Extended/.test(source.text)), `missing extended action: ${sections.join("; ")}`);
  assert.ok(rules.some((source) => /Resisted/.test(source.text)), `missing resisted action: ${sections.join("; ")}`);
  assert.ok(rules.some((source) => /Teamwork/.test(source.text)), `missing teamwork: ${sections.join("; ")}`);
});

test("combat turn questions retrieve initiative, attack, and resolution stages", async () => {
  const results = await retrieveKnowledge("How are combat turns and actions structured?", { limit: 6, maxPerFile: 3 });
  const combat = results.filter((source) => source.file === "knowledge/core_rules/04_combat.md");
  const sections = combat.map((source) => `${source.section} (${source.score})`);
  assert.ok(combat.some((source) => /Stage One: Initiative/.test(source.text)), `missing initiative stage: ${sections.join("; ")}`);
  assert.ok(combat.some((source) => /Stage Two: Attack/.test(source.text)), `missing attack stage: ${sections.join("; ")}`);
  assert.ok(combat.some((source) => /Stage Three: Resolution/.test(source.text)), `missing resolution stage: ${sections.join("; ")}`);
});

test("broad combat-damage questions retrieve multiple damage, health, and soak sections", async () => {
  const results = await retrieveKnowledge("How are damage, health levels, injury and soak handled in combat?", { limit: 6, maxPerFile: 5 });
  const combat = results.filter((source) => source.file === "knowledge/core_rules/04_combat.md");
  const sections = combat.map((source) => `${source.section} (${source.score})`);
  assert.ok(combat.some((source) => /Damage Types/.test(source.section)), `missing damage types: ${sections.join("; ")}`);
  assert.ok(combat.some((source) => /Health Chart|Wound Penalties|Incapacitated/.test(source.section)), `missing health rules: ${sections.join("; ")}`);
  assert.ok(combat.some((source) => /Each soak success removes one point of damage/.test(source.text)), `missing soak procedure: ${sections.join("; ")}`);
});

test("dice-pool and success questions retrieve both the pool and success rules", async () => {
  const results = await retrieveKnowledge("How are dice pools formed and how do I count successes, failures, and botches?", { limit: 6, maxPerFile: 2 });
  const mechanics = results.filter((source) => source.file === "knowledge/core_rules/03_dice_mechanics.md");
  assert.ok(mechanics.some((source) => /Forming the pool/.test(source.text)));
  assert.ok(mechanics.some((source) => /Every 1 rolled subtracts one success|Every 1 rolled subtracts one success/i.test(source.text)));
});

test("generic Lore questions retrieve the rules framework and routing notes", async () => {
  const results = await retrieveKnowledge("What are Lore paths and evocations, and where do I find a specific power's mechanics?");
  const files = new Set(results.map((source) => source.file));
  assert.ok(files.has("knowledge/core_rules/06_demonic_powers.md"), `missing Demonic Powers framework: ${results.map((source) => source.file).join(", ")}`);
  assert.ok(files.has("knowledge/core_rules/07_lore.md"), `missing Lore routing: ${results.map((source) => source.file).join(", ")}`);
});

test("Earthbound worship questions retrieve both Faith rules and the Cult/Worship Backgrounds", async () => {
  const results = await retrieveKnowledge("How do worship rituals and ordinary cult activity provide Faith to an Earthbound?");
  const files = new Set(results.map((source) => source.file));
  assert.ok(files.has("knowledge/core_rules/earthbound_powers.md"), `missing Earthbound Faith rules: ${results.map((source) => source.file).join(", ")}`);
  assert.ok(files.has("knowledge/core_rules/earthbound_backgrounds.md"), `missing Cult/Worship rules: ${results.map((source) => source.file).join(", ")}`);
});

test("Earthbound possession and holy-ground questions retrieve the exact power rules", async () => {
  const results = await retrieveKnowledge("How long can an Earthbound possess a worshipper, and what does holy ground do to it?", { limit: 6, maxPerFile: 2 });
  const powers = results.filter((source) => source.file === "knowledge/core_rules/earthbound_powers.md");
  assert.ok(powers.some((source) => /48 hours/.test(source.text)), `missing possession duration: ${powers.map((source) => source.section).join(", ")}`);
  assert.ok(powers.some((source) => /holy ground/i.test(source.text)), `missing holy-ground rule: ${powers.map((source) => source.section).join(", ")}`);
});

test("Earthbound overview questions retrieve the setting overview rather than a random powers section", async () => {
  const results = await retrieveKnowledge("Why are the Earthbound not simply ordinary fallen demons with more power?");
  const overview = results.find((source) => source.file === "knowledge/setting/earthbound.md");
  assert.ok(overview, `missing Earthbound overview: ${results.map((source) => source.file).join(", ")}`);
  assert.match(overview.text, /reliquar/i);
});

test("broad House role-and-theme questions prefer the supplement account", async () => {
  const results = await retrieveKnowledge("What role and themes are associated with the House of the Rising Wind?");
  const scourges = results.find((source) => source.file === "knowledge/setting/houses/scourges.md");
  assert.ok(scourges, `missing Scourges House reference: ${results.map((source) => source.file).join(", ")}`);
  assert.match(scourges.section, /Supplement account|Character and lore cues/);
  assert.match(scourges.page, /36-61/);
});

test("retrieval finds firearm attack procedures and pistol weapon statistics", async () => {
  const query = "Please provide the relevant firearm attack rules or a supplied character sheet/house rule for resolving a pistol shot. Earlier we established a fight between a character and a guard, both armed with pistols, and asked how to roll initiative.";
  const results = await retrieveKnowledge(query, { limit: 6, maxPerFile: 2 });
  const combatChunks = results.filter((source) => source.file === "knowledge/core_rules/04_combat.md");
  const weaponChart = combatChunks.find((source) => /Pistol, Lt\.|Pistol, Hvy\./.test(source.text));
  const firearmRules = combatChunks.find((source) => /Dexterity \+ Firearms/.test(source.text));
  assert.ok(weaponChart, `expected firearm details; got ${combatChunks.map((source) => `${source.section} (${source.score})`).join(", ")}`);
  assert.ok(firearmRules, `expected firearm attack procedure; got ${combatChunks.map((source) => `${source.section} (${source.score})`).join(", ")}`);
});

test("retrieval maps a light-pistol damage question to the light-pistol table row", async () => {
  const results = await retrieveKnowledge("What damage rating should I use for the light pistol, or can you provide the relevant weapon-table entry?", {
    limit: 6,
    maxPerFile: 2,
  });
  const weaponChart = results.find((source) => source.file === "knowledge/core_rules/04_combat.md" && /Pistol, Lt\./.test(source.text));
  assert.ok(weaponChart, `expected light pistol row; got ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(weaponChart.text, /Pistol, Lt\. \| 4 \|/);
});

test("retrieval prefers the named antagonist stat block for NPC trait questions", async () => {
  const results = await retrieveKnowledge("What are the stats of the sample Devil antagonist in the Antagonists chapter?");
  const statBlock = results.find((source) => source.file === "knowledge/npcs/source_antagonists.md" && /Attributes/.test(source.text));
  assert.ok(statBlock, `missing sample Devil stats: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(statBlock.text, /Strength 2/);
  assert.match(statBlock.page, /285/);
});

test("retrieval routes demon summoning and reusable thrall templates to focused source notes", async () => {
  const summoning = await retrieveSummoningBindingSupport("How can a human occultist summon a demon from Hell and bind her with her True Name?");
  assert.ok(summoning.length >= 3, `missing focused summoning sections: ${summoning.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(summoning.map((source) => source.text).join("\n"), /Wits \+ Occult/);
  assert.match(summoning.map((source) => source.text).join("\n"), /contested Willpower/);
  assert.deepEqual(await retrieveSummoningBindingSupport("I look around the alley."), []);

  const thralls = await retrieveKnowledge("I need a reusable mortal thrall statblock template with strong athletic physical Traits.", {
    limit: 6,
    maxPerFile: 3,
  });
  const athletic = thralls.find((source) => source.file === "knowledge/npcs/thrall_templates/athletic_specialist.md");
  assert.ok(athletic, `missing athletic thrall template: ${thralls.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(athletic.text, /Strength 5/);
  assert.match(athletic.text, /already include these bonuses/);
});

test("City of Angels retrieval keeps the Devil's Night timeline and Lucifer uncertainty distinct", async () => {
  const results = await retrieveKnowledge("What happened on Devil's Night in Los Angeles, and what is still unknown about Lucifer?");
  assert.ok(results.some((source) => source.file === "knowledge/city_of_angels/timeline.md"), "expected the event timeline");
  const lucifer = results.find((source) => source.file === "knowledge/city_of_angels/courts_and_threats.md" && /Lucifer — established versus open/.test(source.section));
  assert.ok(lucifer, `expected the open Lucifer question: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(lucifer.text, /Open question/);
});

test("City of Angels retrieval finds the two courts and their political situation", async () => {
  const results = await retrieveKnowledge("Who leads the Infernal Court and Blood Court in Los Angeles, and what are the political conflicts?");
  const courts = results.find((source) => source.file === "knowledge/city_of_angels/courts_and_threats.md" && /Infernal Court/.test(source.section));
  assert.ok(courts, `expected LA court records: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(courts.text, /Kishar/);
  assert.equal(courts.information_scope, "storyteller_only");
});

test("City of Angels retrieval returns operational court ministry guidance", async () => {
  const results = await retrieveKnowledge("What are the five ministries of the Infernal Court responsible for?");
  const ministries = results.find((source) => source.file === "knowledge/city_of_angels/court_system.md" && /Five ministries/.test(source.section));
  assert.ok(ministries, `expected court operations: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  for (const name of ["Eagles", "Aurochs", "Lions", "Dust", "Dragons"]) assert.match(ministries.text, new RegExp(name));
});

test("City of Angels retrieval finds the Treasure Hunt as an adaptable seed", async () => {
  const results = await retrieveKnowledge("What is the Treasure Hunt chronicle seed clue network?");
  const seed = results.find((source) => source.file === "knowledge/city_of_angels/chronicle_seeds.md" && /Treasure Hunt/.test(source.section));
  assert.ok(seed, `expected the seed framework: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(seed.text, /Possible outcomes/);
});

test("City of Angels retrieval finds playable district and hidden-location records", async () => {
  const results = await retrieveKnowledge("Where is the Catalina hidden bastion, and what supernatural significance does it have?");
  const location = results.find((source) => source.file === "knowledge/city_of_angels/districts_and_locations.md");
  assert.ok(location, `expected location index: ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(location.text, /Enshagkushanna/);
  assert.ok(location.page);
  assert.equal(location.information_scope, "mixed");
});

test("retrieval includes damage resolution after a successful light-pistol hit", async () => {
  const query = "The guard was hit by my light pistol with 3 attack successes at difficulty 4. How do I roll damage and soak now?";
  const results = await retrieveKnowledge(query, { limit: 6, maxPerFile: 4 });
  const combatChunks = results.filter((source) => source.file === "knowledge/core_rules/04_combat.md");
  const weaponChart = combatChunks.find((source) => /Pistol, Lt\. \| 4 \|/.test(source.text));
  const damageRules = combatChunks.find((source) => /Extra successes/.test(source.text) && /base difficulty of 6/.test(source.text));
  const soakRules = combatChunks.find((source) => /Soak/.test(source.section) || /victim may attempt to soak/i.test(source.text));
  assert.ok(weaponChart, `weapon chart was not returned: ${combatChunks.map((source) => source.section).join("; ")}`);
  assert.ok(damageRules, `damage procedure was not returned: ${combatChunks.map((source) => source.section).join("; ")}`);
  assert.ok(soakRules, `soak rules were not returned: ${combatChunks.map((source) => source.section).join("; ")}`);
});

test("turn-context retrieval preserves the combat action through an attack-result follow-up", async () => {
  const turn = {
    type: "roll_result",
    result: "3 successes at difficulty 4",
    session: {
      scene_state: "A character and a guard face each other in a corridor; both have pistols.",
      pending_roll: {
        pool: "Dexterity + Firearms",
        reason: "Hit the guard with the light pistol.",
      },
      recent_messages: [
        { role: "player", text: "I have a light pistol and the guard has a pistol." },
        { role: "storyteller", text: "The guard is within range." },
        { role: "player", text: "I fire at the guard." },
      ],
    },
  };
  const query = makeRetrievalQuery(turn);
  const results = await retrieveKnowledge(query, { limit: 6, maxPerFile: 3 });
  const combat = results.filter((source) => source.file === "knowledge/core_rules/04_combat.md");
  assert.ok(combat.some((source) => /Pistol, Lt\./.test(source.text)));
  assert.ok(combat.some((source) => /Extra successes/.test(source.text) && /base difficulty of 6/.test(source.text)), `damage resolution was not returned: ${combat.map((source) => `${source.section} (${source.score})`).join("; ")}`);
});

test("an initiative result keeps the declared firearm headshot and forces its attack, weapon, and targeting rules", async () => {
  const turn = {
    type: "roll_result",
    text: "9",
    result: "9",
    session: {
      scene_state: "The hitman is within arm reach, watching as the moment turns violent.",
      pending_roll: {
        roll_type: "initiative",
        pool: "1d10 + Dexterity + Wits",
        reason: "Roll initiative before the declared gunshot.",
      },
      recent_messages: [
        { role: "player", type: "action", text: "Zariel assumes Reaping gives temporary Faith. He picks up the mans gun and shoots him in the forehead, then answers the phone." },
        { role: "storyteller", type: "npc_roll_result", text: "Hitman initiative 2 + rating 4 = 6." },
        { role: "storyteller", type: "narration", text: "The gun is in reach and the hitman is close, watching." },
        { role: "storyteller", type: "roll_request", text: "Roll initiative." },
      ],
    },
  };
  const query = makeRetrievalQuery(turn);
  assert.match(query, /Declared action awaiting resolution after initiative/);
  assert.equal(isFirearmAttackQuery(query), true);

  const base = await retrieveKnowledge(query, { limit: 6, maxPerFile: 3 });
  const focused = await retrieveFirearmAttackSupport(query);
  const sources = [...focused, ...base];
  const attack = sources.find((source) => /Stage Two: Attack/.test(source.section));
  const maneuvers = sources.find((source) => /Ranged Combat Maneuvers/.test(source.section));
  const weaponChart = sources.find((source) => /Ranged Weapons/.test(source.section));
  const targeting = sources.find((source) => /General Maneuvers/.test(source.section) && /Targeting chart/.test(source.text));
  assert.ok(attack, "missing combat attack procedure");
  assert.match(attack.text, /Ranged — guns \| Dexterity \+ Firearms/);
  assert.ok(maneuvers, `missing ranged firearm procedure: ${sources.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
  assert.match(maneuvers.text, /Point-blank \(target within two meters\) \| 4/);
  assert.ok(weaponChart, "missing firearm weapon table");
  assert.ok(targeting, "missing called-shot targeting chart");
  assert.match(targeting.text, /Small \(hand, head, weapon\) \| \+2 \| \+1/);
});

test("City of Angels campaign setting and overlay inform turn retrieval", () => {
  const query = makeRetrievalQuery({
    type: "player_action",
    text: "I ask the court clerk who controls the courthouse tonight.",
    campaign: {
      setting: "Los Angeles, City of Angels",
      campaign_bible: {
        summary: "An open-world chronicle in the City of Angels.",
        world_notes: "The player is investigating a court ministry and its rivals.",
      },
    },
    session: { scene_state: "Inside a City of Angels court ministry." },
  });
  assert.match(query, /Los Angeles, City of Angels/);
  assert.match(query, /open-world chronicle in the City of Angels/);
  assert.match(query, /court ministry and its rivals/);
});

test("turn-context retrieval follows a successful damage roll with soak rules", async () => {
  const turn = {
    type: "roll_result",
    result: "2 damage successes",
    session: {
      scene_state: "The guard was hit by a light pistol.",
      pending_roll: { pool: "6 damage dice", reason: "Roll damage for the light-pistol attack." },
      recent_messages: [
        { role: "storyteller", text: "The light pistol's damage pool is 6 dice at difficulty 6." },
      ],
    },
  };
  const results = await retrieveKnowledge(makeRetrievalQuery(turn), { limit: 6, maxPerFile: 4 });
  const soak = results.find((source) => source.file === "knowledge/core_rules/04_combat.md" && /Each soak success removes one point of damage/.test(source.text));
  assert.ok(soak, `expected soak rules after damage; got ${results.map((source) => `${source.file} — ${source.section}`).join("; ")}`);
});

test("retrieval leaves unrelated/no-content queries without fabricated passages", async () => {
  assert.deepEqual(await retrieveKnowledge("qzxv-7319 blorfglorp"), []);
});

test("retrieval acceptance corpus has strong expected-source recall in the top six", async (t) => {
  let expectedCount = 0;
  let foundCount = 0;
  let pageMatchCount = 0;
  let foundExpectedCount = 0;
  const misses = [];
  const sourceMisses = [];
  const pageMisses = [];
  for (const testCase of cases) {
    const results = await retrieveKnowledge(testCase.question, { limit: 6 });
    const returnedFiles = new Set(results.map((result) => result.file));
    for (const expected of testCase.expected_sources) {
      expectedCount += 1;
      if (returnedFiles.has(expected.file)) {
        foundCount += 1;
        foundExpectedCount += 1;
        const expectedPages = pageNumbers(expected.book_pages);
        const returnedPages = results.filter((result) => result.file === expected.file).flatMap((result) => [...pageNumbers(result.page)]);
        if (returnedPages.some((page) => expectedPages.has(page))) pageMatchCount += 1;
        else {
          pageMisses.push(`${testCase.id}:${expected.file} expected ${expected.book_pages}, got ${results.filter((result) => result.file === expected.file).map((result) => `${result.section} [${result.page}]`).join(" / ")}`);
          misses.push(`${testCase.id}: ${expected.file} page ${expected.book_pages} not reflected in returned pages`);
        }
      }
      else {
        sourceMisses.push(`${testCase.id}:${expected.file} (got ${results.map((result) => result.file).join(", ")})`);
        misses.push(`${testCase.id}: ${expected.file}; got ${results.map((result) => `${result.file} (${result.score})`).join(", ")}`);
      }
    }
  }
  const recall = foundCount / expectedCount;
  const pageRecall = pageMatchCount / Math.max(foundExpectedCount, 1);
  t.diagnostic(`Expected source-file recall: ${foundCount}/${expectedCount} (${(recall * 100).toFixed(1)}%); page-range overlap for returned expected files: ${pageMatchCount}/${foundExpectedCount} (${(pageRecall * 100).toFixed(1)}%).`);
  if (sourceMisses.length || pageMisses.length) t.diagnostic(`Source misses: ${sourceMisses.join(", ") || "none"}; page misses: ${pageMisses.join(", ") || "none"}.`);
  assert.ok(recall >= 0.9, `Expected-source recall ${foundCount}/${expectedCount} (${recall.toFixed(3)}); misses: ${misses.join("; ")}`);
  assert.ok(pageRecall >= 0.9, `Expected-page overlap ${pageMatchCount}/${foundExpectedCount} (${pageRecall.toFixed(3)}); misses: ${misses.join("; ")}`);
});
