"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createEmptySheet,
  normalizeCharacterSheet,
  makeStorytellerCharacterContext,
  makeSheetBackup,
  restoreSheetBackup,
} = require("../character-sheet.js");

test("the character sheet contains requested backstory, descriptions, and Haven fields but no faction or court notes", () => {
  const sheet = createEmptySheet();
  assert.deepEqual(sheet.history, { fallenBackstory: "", hostBackstory: "", npcRelationships: [] });
  assert.deepEqual(sheet.descriptions, { hostAge: "", hostAppearance: "" });
  assert.deepEqual(sheet.apocalypticForm, {
    lowTormentAbilities: ["", "", "", ""],
    highTormentAbilities: ["", "", "", ""],
    lowTormentDescription: "",
    highTormentDescription: "",
  });
  assert.deepEqual(sheet.haven, { name: "", description: "" });
  assert.equal(sheet.health.Bruised, "");
  assert.equal(Object.hasOwn(sheet, "factionNotes"), false);
  assert.equal(Object.hasOwn(sheet, "courtNotes"), false);
});

test("experience points are not clamped to the 0–10 trait rating range", () => {
  assert.equal(normalizeCharacterSheet({ experience: 27 }).experience, 27);
  assert.equal(normalizeCharacterSheet({ experience: 12000 }).experience, 9999);
  assert.equal(normalizeCharacterSheet({ experience: -4 }).experience, 0);
});

test("legacy character details migrate into the full character sheet", () => {
  const sheet = normalizeCharacterSheet(null, {
    name: "Ariadne",
    celestialName: "Ariadne of the Ashen Choir",
    hostName: "Mara",
    house: "Fiends",
    age: "34",
    description: "A tired night-shift nurse.",
    celestialDescription: "A figure haloed in black flame.",
    fallenBackstory: "She served before the Fall.",
    hostBackstory: "Mara grew up in Los Angeles.",
  });
  assert.equal(sheet.identity.fallenName, "Ariadne of the Ashen Choir");
  assert.equal(sheet.identity.hostName, "Mara");
  assert.equal(sheet.descriptions.hostAge, "34");
  assert.equal(sheet.descriptions.hostAppearance, "A tired night-shift nurse.");
  assert.equal(sheet.apocalypticForm.lowTormentDescription, "A figure haloed in black flame.");
  assert.equal(sheet.history.fallenBackstory, "She served before the Fall.");
  assert.equal(sheet.history.hostBackstory, "Mara grew up in Los Angeles.");
});

test("NPC backstory relationships normalize, reach the Storyteller, and survive backup", () => {
  const sheet = createEmptySheet();
  sheet.identity.fallenName = "Ariadne";
  sheet.history.npcRelationships = [
    { npcName: "Mara", personality: "Protective, but hides her fear behind jokes.", relationship: "The host's wife; Ariadne inherited this marriage." },
    { npcName: "The Ashen King", personality: "Patient and possessive.", relationship: "Ariadne is bound to serve him." },
    { npcName: "", personality: "", relationship: "" },
  ];

  const normalized = normalizeCharacterSheet(sheet);
  assert.equal(normalized.history.npcRelationships.length, 3);
  const context = makeStorytellerCharacterContext({ sheet: normalized });
  assert.deepEqual(context.npc_relationships, [
    {
      npc_name: "Mara",
      personality: "Protective, but hides her fear behind jokes.",
      relationship_with_player_character: "The host's wife; Ariadne inherited this marriage.",
    },
    {
      npc_name: "The Ashen King",
      personality: "Patient and possessive.",
      relationship_with_player_character: "Ariadne is bound to serve him.",
    },
  ]);

  const restored = restoreSheetBackup(makeSheetBackup({ sheet }));
  assert.deepEqual(restored.history.npcRelationships, normalized.history.npcRelationships);
});

test("legacy Apocalyptic Form and Appearance fields migrate to separate low/high descriptions", () => {
  const sheet = normalizeCharacterSheet({
    apocalypticForm: { appearance: "Smoke-black skin and ember-red eyes." },
    descriptions: { apocalypticFormDescription: "A radiant golden halo." },
  });
  assert.equal(sheet.apocalypticForm.lowTormentDescription, "A radiant golden halo.");
  assert.equal(sheet.apocalypticForm.highTormentDescription, "Smoke-black skin and ember-red eyes.");
  assert.equal(Object.hasOwn(sheet.apocalypticForm, "appearance"), false);
  assert.equal(Object.hasOwn(sheet.descriptions, "apocalypticFormDescription"), false);
});

test("health track records bashing, lethal, and aggravated marks and upgrades legacy checks", () => {
  const sheet = createEmptySheet();
  sheet.health.Bruised = "bashing";
  sheet.health.Hurt = "lethal";
  sheet.health.Injured = "aggravated";
  const normalized = normalizeCharacterSheet(sheet);
  assert.equal(normalized.health.Bruised, "bashing");
  assert.equal(normalized.health.Hurt, "lethal");
  assert.equal(normalized.health.Injured, "aggravated");

  const upgraded = normalizeCharacterSheet({ health: { Bruised: true, Hurt: false } });
  assert.equal(upgraded.health.Bruised, "bashing");
  assert.equal(upgraded.health.Hurt, "");
});

test("adding specialties preserves saved ratings and supplies blank specialty fields", () => {
  const sheet = normalizeCharacterSheet({
    attributes: { Strength: 4, Wits: 2 },
    abilities: { Talents: { Alertness: 3, Athletics: 1 } },
  });
  assert.equal(sheet.attributes.Strength, 4);
  assert.equal(sheet.attributes.Wits, 2);
  assert.equal(sheet.abilities.Talents.Alertness, 3);
  assert.equal(sheet.abilities.Talents.Athletics, 1);
  assert.equal(sheet.attributeSpecialties.Strength, "");
  assert.equal(sheet.abilitySpecialties.Talents.Alertness, "");

  sheet.attributeSpecialties.Strength = "lifting";
  sheet.abilitySpecialties.Talents.Alertness = "hearing";
  const context = makeStorytellerCharacterContext({ sheet });
  assert.equal(JSON.stringify(context).includes("lifting"), false);
  assert.equal(JSON.stringify(context).includes("hearing"), false);
});

test("four low- and high-Torment slots preserve existing saved ability entries", () => {
  const sheet = normalizeCharacterSheet({
    apocalypticForm: {
      lowTormentAbilities: ["Wings", "Enhanced Senses", "Dead Reckoning"],
      highTormentAbilities: ["Frenzy", "Venom", "Claws"],
    },
  });
  assert.deepEqual(sheet.apocalypticForm.lowTormentAbilities, ["Wings", "Enhanced Senses", "Dead Reckoning", ""]);
  assert.deepEqual(sheet.apocalypticForm.highTormentAbilities, ["Frenzy", "Venom", "Claws", ""]);
});

test("Storyteller character context exposes form details while keeping other sheet mechanics private", () => {
  const sheet = createEmptySheet();
  sheet.identity.fallenName = "Ariadne";
  sheet.identity.hostName = "Mara";
  sheet.identity.house = "Fiends";
  sheet.identity.faction = "Luciferans";
  sheet.attributes.Strength = 5;
  sheet.history.fallenBackstory = "Fallen narrative.";
  sheet.history.hostBackstory = "Host narrative.";
  sheet.descriptions.hostAge = "34";
  sheet.descriptions.hostAppearance = "Host appearance.";
  sheet.identity.visage = "Visage of the Flames";
  sheet.apocalypticForm.lowTormentDescription = "Golden flame and radiant eyes.";
  sheet.apocalypticForm.highTormentDescription = "Black smoke skin and ember-red eyes.";
  sheet.apocalypticForm.lowTormentAbilities[0] = "Immunity to Fire";
  sheet.apocalypticForm.highTormentAbilities[0] = "Claws/Teeth";
  sheet.haven.name = "The old observatory";
  sheet.health.Hurt = "aggravated";
  sheet.merits[0] = { name: "Acute Sense", type: "Physical", cost: "1", notes: "private merit details" };
  sheet.flaws[0] = { name: "Nightmares", type: "Infernal", cost: "1", notes: "private flaw details" };

  const context = makeStorytellerCharacterContext({ sheet });
  assert.deepEqual(Object.keys(context), [
    "fallen_name",
    "host_name",
    "host_age",
    "fallen_backstory",
    "host_backstory",
    "npc_relationships",
    "host_physical_description",
    "apocalyptic_form",
    "merits",
    "flaws",
  ]);
  assert.equal(context.fallen_name, "Ariadne");
  assert.equal(context.host_age, "34");
  assert.deepEqual(context.apocalyptic_form, {
    visage: "Visage of the Flames",
    low_torment_description: "Golden flame and radiant eyes.",
    high_torment_description: "Black smoke skin and ember-red eyes.",
    low_torment_abilities: ["Immunity to Fire"],
    high_torment_abilities: ["Claws/Teeth"],
  });
  assert.equal(JSON.stringify(context).includes("Fiends"), false);
  assert.equal(JSON.stringify(context).includes("Luciferans"), false);
  assert.equal(JSON.stringify(context).includes("Strength"), false);
  assert.equal(JSON.stringify(context).includes("observatory"), false);
  assert.equal(JSON.stringify(context).includes("aggravated"), false);
  assert.deepEqual(context.merits, ["Acute Sense"]);
  assert.deepEqual(context.flaws, ["Nightmares"]);
  assert.equal(JSON.stringify(context).includes("Physical"), false);
  assert.equal(JSON.stringify(context).includes("private merit details"), false);
  assert.equal(JSON.stringify(context).includes("private flaw details"), false);
});

test("character-sheet JSON export and import preserve sheet data and reject unsupported files", () => {
  const sheet = createEmptySheet();
  sheet.identity.fallenName = "Ariadne";
  sheet.history.fallenBackstory = "A long history.";
  sheet.apocalypticForm.highTormentDescription = "Wreathed in spectral smoke.";
  sheet.apocalypticForm.highTormentAbilities[0] = "Claws/Teeth";
  sheet.attributes.Wits = 4;
  sheet.haven.name = "The old observatory";
  const backup = makeSheetBackup({ name: "Ariadne", sheet }, "2026-11-14T00:00:00.000Z");
  const restored = restoreSheetBackup(JSON.parse(JSON.stringify(backup)));
  assert.equal(restored.identity.fallenName, "Ariadne");
  assert.equal(restored.history.fallenBackstory, "A long history.");
  assert.equal(restored.attributes.Wits, 4);
  assert.equal(restored.haven.name, "The old observatory");
  assert.equal(restored.apocalypticForm.highTormentDescription, "Wreathed in spectral smoke.");
  assert.equal(restored.apocalypticForm.highTormentAbilities[0], "Claws/Teeth");
  assert.throws(() => restoreSheetBackup({ format: "wrong", version: 1, sheet }), /not a supported/);
});
