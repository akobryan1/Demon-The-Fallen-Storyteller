"use strict";

(() => {
  const FORMAT = "demon-fallen-character-sheet";
  const VERSION = 1;

  const ATTRIBUTE_GROUPS = {
    Physical: ["Strength", "Dexterity", "Stamina"],
    Social: ["Charisma", "Manipulation", "Appearance"],
    Mental: ["Perception", "Intelligence", "Wits"],
  };
  const ABILITY_GROUPS = {
    Talents: ["Alertness", "Athletics", "Awareness", "Brawl", "Dodge", "Empathy", "Expression", "Intimidation", "Intuition", "Leadership", "Streetwise", "Subterfuge"],
    Skills: ["Animal Ken", "Crafts", "Demolitions", "Drive", "Etiquette", "Firearms", "Melee", "Performance", "Security", "Stealth", "Survival", "Technology"],
    Knowledges: ["Academics", "Computer", "Finance", "Investigation", "Law", "Linguistics", "Medicine", "Occult", "Politics", "Religion", "Research", "Science"],
  };
  const EXPANDED_BACKGROUND_GROUPS = ["Allies", "Contacts", "Eminence", "Fame", "Followers", "Influence", "Legacy", "Mentor", "Pacts", "Paragon", "Resources", "Other"];
  const HEALTH_LEVELS = ["Bruised", "Hurt", "Injured", "Wounded", "Mauled", "Crippled", "Incapacitated"];
  const DAMAGE_TYPES = ["", "bashing", "lethal", "aggravated"];

  const identityFields = [
    ["fallenName", "Fallen Name", "text"],
    ["hostName", "Host Name", "text"],
    ["player", "Player", "text"],
    ["chronicle", "Chronicle", "text"],
    ["nature", "Nature", "text"],
    ["demeanor", "Demeanor", "text"],
    ["house", "House", "text"],
    ["faction", "Faction", "text"],
    ["concept", "Concept", "text"],
    ["visage", "Visage", "text"],
  ];

  function blankRows(count, fields) {
    return Array.from({ length: count }, () => Object.fromEntries(fields.map((field) => [field, field === "dots" ? 0 : ""])));
  }

  function createEmptySheet() {
    const attributes = Object.fromEntries(Object.values(ATTRIBUTE_GROUPS).flat().map((trait) => [trait, 1]));
    const attributeSpecialties = Object.fromEntries(Object.values(ATTRIBUTE_GROUPS).flat().map((trait) => [trait, ""]));
    const abilities = Object.fromEntries(Object.entries(ABILITY_GROUPS).map(([group, traits]) => [
      group,
      Object.fromEntries(traits.map((trait) => [trait, 0])),
    ]));
    const abilitySpecialties = Object.fromEntries(Object.entries(ABILITY_GROUPS).map(([group, traits]) => [
      group,
      Object.fromEntries(traits.map((trait) => [trait, ""])),
    ]));
    return {
      identity: Object.fromEntries(identityFields.map(([key]) => [key, ""])),
      attributes,
      attributeSpecialties,
      abilities,
      abilitySpecialties,
      backgrounds: blankRows(7, ["name", "dots"]),
      lore: blankRows(7, ["name", "dots"]),
      virtues: { Conscience: 1, Conviction: 1, Courage: 1 },
      otherTraits: blankRows(7, ["name", "dots"]),
      faith: { permanent: 0, temporary: 0 },
      torment: { permanent: 0, temporary: 0 },
      health: Object.fromEntries(HEALTH_LEVELS.map((level) => [level, ""])),
      willpower: { permanent: 0, temporary: 0 },
      experience: 0,
      merits: blankRows(7, ["name", "type", "cost"]),
      flaws: blankRows(7, ["name", "type", "cost"]),
      apocalypticForm: {
        lowTormentAbilities: ["", "", "", ""],
        highTormentAbilities: ["", "", "", ""],
        lowTormentDescription: "",
        highTormentDescription: "",
      },
      rituals: Array(7).fill(""),
      additionalLorePaths: blankRows(9, ["name", "dots"]),
      relics: blankRows(6, ["name", "type", "activationCost"]),
      pacts: blankRows(6, ["name", "gifts", "offeredFaith"]),
      expandedBackgrounds: Object.fromEntries(EXPANDED_BACKGROUND_GROUPS.map((group) => [group, Array(3).fill("")])),
      possessions: {
        gearCarried: Array(5).fill(""),
        equipmentOwned: Array(5).fill(""),
        misc: Array(5).fill(""),
      },
      bastions: blankRows(3, ["location", "description"]),
      combat: blankRows(3, ["weaponAttack", "damage", "range", "rate", "clip", "conceal", "armor"]),
      history: { fallenBackstory: "", hostBackstory: "", npcRelationships: [] },
      descriptions: { hostAge: "", hostAppearance: "" },
      haven: { name: "", description: "" },
    };
  }

  function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function mergeKnown(defaultValue, value) {
    if (Array.isArray(defaultValue)) {
      if (!Array.isArray(value)) return defaultValue;
      return defaultValue.map((fallback, index) => mergeKnown(fallback, value[index]));
    }
    if (isRecord(defaultValue)) {
      const source = isRecord(value) ? value : {};
      return Object.fromEntries(Object.entries(defaultValue).map(([key, fallback]) => [key, mergeKnown(fallback, source[key])]));
    }
    if (typeof defaultValue === "number") {
      const number = Number(value);
      return Number.isFinite(number) ? Math.max(0, Math.min(10, number)) : defaultValue;
    }
    if (typeof defaultValue === "boolean") return typeof value === "boolean" ? value : defaultValue;
    return typeof value === "string" ? value.slice(0, 12000) : defaultValue;
  }

  function normalizeCharacterSheet(sheet, legacy = {}) {
    const normalized = mergeKnown(createEmptySheet(), sheet);
    const experience = Number(sheet?.experience);
    normalized.experience = Number.isFinite(experience) ? Math.max(0, Math.min(9999, Math.trunc(experience))) : 0;
    normalized.history.npcRelationships = Array.isArray(sheet?.history?.npcRelationships)
      ? sheet.history.npcRelationships.slice(0, 40).map((relationship) => ({
        npcName: typeof relationship?.npcName === "string" ? relationship.npcName.slice(0, 100) : "",
        personality: typeof relationship?.personality === "string" ? relationship.personality.slice(0, 2000) : "",
        relationship: typeof relationship?.relationship === "string" ? relationship.relationship.slice(0, 2000) : "",
      }))
      : [];
    // Migrate the former shared Apocalyptic Form description and Appearance fields.
    if (!normalized.apocalypticForm.lowTormentDescription.trim()) {
      normalized.apocalypticForm.lowTormentDescription = typeof sheet?.descriptions?.apocalypticFormDescription === "string"
        ? sheet.descriptions.apocalypticFormDescription.slice(0, 12000)
        : "";
    }
    if (!normalized.apocalypticForm.highTormentDescription.trim()) {
      normalized.apocalypticForm.highTormentDescription = typeof sheet?.apocalypticForm?.appearance === "string"
        ? sheet.apocalypticForm.appearance.slice(0, 12000)
        : "";
    }
    for (const level of HEALTH_LEVELS) {
      const damage = sheet?.health?.[level];
      normalized.health[level] = DAMAGE_TYPES.includes(damage) ? damage : damage === true ? "bashing" : "";
    }
    if (!isRecord(sheet)) {
      normalized.identity.fallenName = legacy.celestialName || legacy.name || "";
      normalized.identity.hostName = legacy.hostName || "";
      normalized.identity.house = legacy.house || "";
      normalized.history.fallenBackstory = legacy.fallenBackstory || legacy.backstory || "";
      normalized.history.hostBackstory = legacy.hostBackstory || "";
      normalized.descriptions.hostAge = legacy.age || "";
      normalized.descriptions.hostAppearance = legacy.description || legacy.physical_description || "";
      normalized.apocalypticForm.lowTormentDescription = legacy.celestialDescription || "";
    }
    return normalized;
  }

  function makeStorytellerCharacterContext(character) {
    const sheet = normalizeCharacterSheet(character?.sheet, character || {});
    const namesOnly = (rows) => rows.map((row) => typeof row?.name === "string" ? row.name.trim().slice(0, 100) : "").filter(Boolean);
    return {
      fallen_name: sheet.identity.fallenName,
      host_name: sheet.identity.hostName,
      host_age: sheet.descriptions.hostAge,
      fallen_backstory: sheet.history.fallenBackstory,
      host_backstory: sheet.history.hostBackstory,
      npc_relationships: sheet.history.npcRelationships
        .filter((relationship) => relationship.npcName.trim() || relationship.personality.trim() || relationship.relationship.trim())
        .map((relationship) => ({
          npc_name: relationship.npcName.trim(),
          personality: relationship.personality.trim(),
          relationship_with_player_character: relationship.relationship.trim(),
        })),
      host_physical_description: sheet.descriptions.hostAppearance,
      apocalyptic_form: {
        visage: sheet.identity.visage,
        low_torment_description: sheet.apocalypticForm.lowTormentDescription,
        high_torment_description: sheet.apocalypticForm.highTormentDescription,
        low_torment_abilities: sheet.apocalypticForm.lowTormentAbilities.filter(Boolean),
        high_torment_abilities: sheet.apocalypticForm.highTormentAbilities.filter(Boolean),
      },
      merits: namesOnly(sheet.merits),
      flaws: namesOnly(sheet.flaws),
    };
  }

  function makeSheetBackup(character, exportedAt = new Date().toISOString()) {
    if (!character || typeof character !== "object") throw new Error("A character sheet is required for export.");
    const sheet = normalizeCharacterSheet(character.sheet, character);
    if (!sheet.identity.fallenName.trim()) throw new Error("A Fallen Name is required for export.");
    return { format: FORMAT, version: VERSION, exportedAt, sheet };
  }

  function restoreSheetBackup(bundle) {
    if (!isRecord(bundle) || bundle.format !== FORMAT || bundle.version !== VERSION || !isRecord(bundle.sheet)) {
      throw new Error("This file is not a supported Demon: The Fallen character-sheet backup.");
    }
    const sheet = normalizeCharacterSheet(bundle.sheet);
    if (!sheet.identity.fallenName.trim()) throw new Error("The character-sheet backup is missing a Fallen Name.");
    return sheet;
  }

  const api = {
    FORMAT,
    VERSION,
    ATTRIBUTE_GROUPS,
    ABILITY_GROUPS,
    EXPANDED_BACKGROUND_GROUPS,
    HEALTH_LEVELS,
    DAMAGE_TYPES,
    IDENTITY_FIELDS: identityFields,
    createEmptySheet,
    normalizeCharacterSheet,
    makeStorytellerCharacterContext,
    makeSheetBackup,
    restoreSheetBackup,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.characterSheet = api;
})();
