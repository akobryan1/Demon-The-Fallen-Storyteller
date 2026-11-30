# Demon: The Fallen — AI Storyteller Project Plan

A technical and development plan for a personal, single-player, LLM-powered Storyteller web application.

---

## 1. Project overview

The application will act as the Storyteller for a single-player **Demon: The Fallen** chronicle. Its primary responsibility is to narrate the world, portray NPCs, interpret player actions, consult the game's rules and lore, and request dice rolls when appropriate.

The player will retain control over:

- Their character sheet and character resources.
- Dice rolling and result submission for their own character.
- Final decisions about their character's actions and intentions.

The local application will roll NPC dice with a cryptographically secure random-number generator. The LLM may propose an NPC dice pool, but never supplies or changes the die faces or outcome. The LLM will not roll dice, update the player's character sheet, or independently decide the player's actions. It may propose NPC changes and campaign-memory updates, but the application will validate and persist those changes.

The central design principle is:

> **The LLM is the Storyteller; the application is the source of truth for game state.**

This separation should improve continuity, reduce accidental state corruption, and make the system easier to debug.

## 2. Recommended architecture

Use a static frontend with a small local backend/API broker. A browser-only application should not contain an OpenAI API key, because users can inspect client-side code and network requests.

```text
┌───────────────────────────────────────────────┐
│          Static Frontend (Browser)             │
│                                               │
│  Chat UI · Story Log · Roll Requests           │
│  NPC Viewer · Campaign Controls                │
└───────────────────────┬───────────────────────┘
                        │ localhost API
┌───────────────────────▼───────────────────────┐
│             Local Backend / API Broker        │
│                                               │
│  Prompt Builder       RAG Retrieval            │
│  State Manager        Response Validator       │
│  Memory Manager       OpenAI API Client        │
└───────────────┬───────────────────┬───────────┘
                │                   │
       ┌────────▼────────┐   ┌──────▼──────────┐
       │ Knowledge Base  │   │ GPT-6 Luna API  │
       │                 │   │                 │
       │ Core Rules      │   │ Storyteller     │
       │ NPC Profiles    │   │ NPC Portrayal   │
       │ Setting / Lore  │   │ Roll Decisions  │
       └─────────────────┘   │ Narration       │
                             └─────────────────┘
                │
       ┌────────▼──────────────────────────────┐
       │         Campaign Persistence          │
       │                                       │
       │ Transcript · Event Log · Scene State  │
       │ NPC Overlays · Session Summaries      │
       └───────────────────────────────────────┘
```

### Suggested technology stack

| Component | Suggested technology | Purpose |
|---|---|---|
| Frontend | HTML, CSS, JavaScript | Static user interface |
| UI framework | Vanilla JavaScript initially; React if preferred | Interface and state rendering |
| Local backend | Node.js + Express | Keeps API key private and coordinates requests |
| LLM | GPT-6 Luna, Medium reasoning | Narration, interpretation, and NPC portrayal |
| LLM integration | OpenAI Responses API | Model requests and tool use |
| RAG | OpenAI File Search initially | Retrieval from rulebook and NPC documents |
| Persistence | SQLite | Campaign, scene, NPC, and event data |
| Structured responses | JSON Schema / Structured Outputs | Reliable communication between model and app |

The application can remain personal and local. It does not need public hosting, user accounts, or a cloud database for its initial version.

### Decisions required before implementation

- Select and record the exact *Demon: The Fallen* edition, errata, and any house rules. Do this before building the rules corpus or encoding roll validation; do not blend editions implicitly.
- Treat the model name above as a planning placeholder. Configure the actual API model ID outside application logic and verify that it is available to the account and supports the features being used before implementation.
- Decide whether campaign data and prompts may be sent to hosted services. Document retention settings and keep an export/backup path; do not upload rulebook text unless the applicable license permits it.
- Keep the initial scope deliberately small: one campaign, one player, one active turn, and at most one unresolved roll unless a later design explicitly supports parallel pending actions.

## 3. Core turn workflow

The application should manage explicit turn states rather than relying on the LLM to remember what phase the game is in.

Suggested states:

- `AWAITING_PLAYER_ACTION`
- `AWAITING_ROLL_RESULT`
- `AWAITING_CLARIFICATION`
- `PROCESSING_STORYTELLER_RESPONSE`
- `RESOLVING_NPC_ROLL` (backend-internal; not a player input state)

### Normal interaction

1. **Player submits an action.**
   - Example: “I approach the abandoned mansion and inspect the front door. I want to see whether someone has tampered with the lock.”
2. **Backend assembles context.**
   - Current scene and location.
   - Campaign and session summaries.
   - Relevant recent conversation.
   - Active NPCs and their current overlays.
   - Relevant established facts and house rules.
3. **Storyteller retrieves relevant references.**
   - Search core rules for mechanics relevant to the action.
   - Search NPC information when an NPC is involved.
   - Search setting or campaign knowledge when lore is relevant.
4. **Storyteller evaluates the action.**
   - Decide whether a roll is necessary.
   - Avoid rolls for routine actions or actions without meaningful uncertainty.
   - Identify the applicable Attribute, Ability, difficulty, and any justified modifiers when a roll is needed.
5. **Backend validates the response.**
   - A player-character roll is saved as pending and moves to `AWAITING_ROLL_RESULT`.
   - An NPC roll request is rolled by the backend; its exact dice and result are returned to the model for interpretation before the player-facing response.
   - The model never provides either actor's die faces or fabricates a result.
6. **Player rolls manually and submits their character's result.**
   - The application sends the player-reported result and relevant pending-roll context to the Storyteller.
7. **Storyteller narrates the outcome.**
   - Interpret the submitted player result or backend-generated NPC result using retrieved rules and established circumstances.
   - Do not reroll or disregard the supplied result.
8. **Backend applies approved state updates.**
   - Save the transcript and event log.
   - Validate and persist NPC or memory updates.
   - Return to `AWAITING_PLAYER_ACTION` unless another interaction is pending.

Treat a pending roll as a durable transaction, not just a prompt string. Give it a unique ID and save the exact request, scene/state version, relevant rule/source references, and the turn it belongs to. Accept a submitted result only for the current pending roll; reject duplicate, stale, or out-of-order submissions. Record manual results as player-reported (the application cannot verify physical dice). Do not advance or commit outcome-dependent state until the result is received and interpreted. If multiple rolls are ever supported, define their ordering and resolution rules explicitly.

### Roll request examples

```json
{
  "actor": "player",
  "roll_type": "dice_pool",
  "attribute": "Perception",
  "ability": "Investigation",
  "difficulty": 7,
  "reason": "Determine whether the lock was tampered with and identify signs of forced entry.",
  "modifiers": [],
  "dice_count": null,
  "npc_name": null,
  "initiative_rating": null
}
```

An NPC request additionally identifies the NPC and the number of dice in the pool (the backend rolls those dice). Never ask the player to supply an NPC's success count or dice faces.

Include a `roll_type`: ordinary `dice_pool` rolls use difficulty and success counting; `initiative` is one d10 + Dexterity + Wits, has no difficulty or successes, and must not be modeled as a success roll. The backend rolls the NPC's one initiative die and adds its supplied initiative rating; the player rolls their own die manually.

The exact Attribute, Ability, difficulty, and relevant mechanics must be determined from the correct Demon: The Fallen edition and the applicable rulebook passage. The example is illustrative, not a rules ruling.

The actual roll-request contract must be edition-aware. Define which fields are required for that edition (for example, pool construction, difficulty, modifiers, and any specialty or opposed-action details); do not assume that Attribute + Ability + difficulty is sufficient for every roll. Keep a stable request ID and source references so the player can see what is being asked and the backend can resume the same request reliably.

## 4. Knowledge base and RAG design

Parse the rulebook into Markdown, but do not treat the entire book as one giant document. Organize it by chapter, subject, and meaningful section so retrieval can find focused passages.

### Suggested folder structure

```text
knowledge/
├── core_rules/
│   ├── 00_system_overview.md
│   ├── 01_character_creation.md
│   ├── 02_attributes_and_abilities.md
│   ├── 03_dice_mechanics.md
│   ├── 04_combat.md
│   ├── 05_social_interactions.md
│   ├── 06_demonic_powers.md
│   ├── 07_lore.md
│   └── 08_other_rules.md
│
├── setting/
│   ├── cosmology.md
│   ├── factions.md
│   ├── houses.md
│   └── important_locations.md
│
└── npcs/
    ├── npc_001.md
    ├── npc_002.md
    └── npc_003.md
```

Adjust the documents to match the actual rulebook's chapter structure and the edition being used.

### Markdown structure

Preserve original headings and subsection boundaries. Include source metadata, such as chapter and page number, whenever possible.

```markdown
# Dice Mechanics

Source: Demon: The Fallen Core Rulebook
Edition: [Specify edition]
Chapter: [Chapter name]
Pages: [Page range]

## Dice Pools

[Parsed rule text]

## Difficulty

[Parsed rule text]

## Successes and Failures

[Parsed rule text]

## Opposed Actions

[Parsed rule text]
```

This is an organizational example only; populate it with the properly parsed material from the book.

### Initial chunking and retrieval settings

Suggested starting values to test, not fixed rules:

| Setting | Initial value |
|---|---:|
| Chunk size | ~800 tokens |
| Chunk overlap | ~200 tokens |
| Retrieved chunks | 4–6 |
| Search | Semantic and keyword / hybrid where available |

Preserve section boundaries and keep tables, examples, and multi-part rules together whenever possible. A chunk should not lose the heading or surrounding context that explains the rule.

### Separate knowledge from campaign state

Use separate logical collections or vector stores for:

1. **Core rules and setting:** mechanics, lore, powers, factions, and other reference material.
2. **NPC profiles:** base statblocks, personalities, backgrounds, relationships, and secrets.
3. **Campaign memory:** searchable long-term facts and historical summaries, if useful.

Do not depend on RAG alone for the active scene or current game state. The backend should provide the current state directly in the prompt context.

### Retrieval quality checks

Before integrating RAG with the full Storyteller, create 30–50 test questions covering different topics. For each question, check whether retrieval returns the correct passage and source location, not merely a vaguely related passage.

Look especially for:

- Incorrect or missing page numbers.
- OCR or parsing errors in numerical values.
- Broken tables.
- Important rules split across chunks.
- Similar terms from different chapters or editions.
- Examples separated from the rules they illustrate.

## 5. NPC management

NPCs should have an immutable or preserved **base profile** and a separate **campaign-specific state overlay**. The Storyteller may propose changes, but should not overwrite the original NPC document.

### Base NPC profile example

```yaml
id: npc_001
name: Father Thomas

attributes:
  strength: 2
  dexterity: 2
  stamina: 2

abilities:
  investigation: 3
  empathy: 3
  occult: 2

personality:
  - Reserved
  - Suspicious
  - Protective

background: >
  A priest who secretly knows about the existence of demons.
```

The example is illustrative and is not a canonical NPC or statblock.

### NPC overlay example

```json
{
  "npc_id": "npc_001",
  "current_motivation": "Investigate the player's character",
  "current_attitude": "Hostile but cautious",
  "new_knowledge": [
    "Suspects the player is not human"
  ],
  "temporary_conditions": [],
  "stat_overrides": {},
  "relationship_changes": []
}
```

### Types of NPC information

| Type | Examples | Storage |
|---|---|---|
| Base characteristics | Attributes, Abilities, history, default personality | Original NPC profile |
| Temporary state | Injury, fear, suspicion, temporary effects | Campaign overlay |
| Permanent development | Changed motivation, relationship, or justified stat change | Campaign overlay with reason and event reference |

Additional NPC requirements:

- Allow the Storyteller to create new NPCs when appropriate.
- Require a reason for permanent changes to a stat.
- Keep a history of NPC updates and support rollback.
- Track what the NPC knows separately from what the player knows.
- Do not reveal NPC secrets in narration unless the player has discovered them.
- Distinguish the Storyteller's knowledge from the character's in-world knowledge.
- Make the default commit policy explicit: validate all proposed updates, and require player review for consequential or irreversible changes (such as permanent NPC/stat changes or major established facts). Record accepted and rejected proposals with event references.

## 6. Persistent campaign memory

Use several memory layers rather than sending the entire transcript on every turn.

### A. Campaign Bible — long-term

Contains durable facts about the chronicle:

- Setting and premise.
- House rules.
- Established world facts.
- Major factions and relationships.
- Important historical events.
- Canonical information established by the player.

### B. Session Summary — long-term

Contains a concise record of each session:

- Important events.
- Completed and failed objectives.
- Revelations and discoveries.
- Consequences of player decisions.
- Important NPC developments.
- Unresolved plot threads.

### C. Current Scene State — short-term

Contains the current playable situation:

- Location and in-world time.
- Active NPCs.
- Immediate circumstances.
- Environmental details.
- Current threats, tensions, and objectives.
- Pending roll or clarification, if any.

### D. Recent Conversation — short-term

Contains the most recent exchanges needed to preserve dialogue and action context. Keep a configurable window and periodically summarize older messages.

### Memory update example

```json
{
  "scene": "Abandoned Mansion",
  "location": "Outskirts of the city",
  "events": [
    "Player discovered evidence of forced entry.",
    "Player found an occult symbol near the entrance."
  ],
  "npc_developments": [],
  "unresolved_threads": [
    "Determine who entered the mansion.",
    "Identify the occult symbol."
  ],
  "established_facts": [
    "The mansion has been abandoned for years."
  ]
}
```

Keep the original transcript as an append-only historical record. Summaries are working memory, not replacements for the source history. Important facts and consequences should be traceable to the events that established them.

## 7. Storyteller prompt design

The system instructions should define the agent's identity, responsibilities, rules authority, roll policy, NPC autonomy, style, continuity requirements, and restrictions.

### Suggested prompt outline

```text
IDENTITY
You are the Storyteller for a single-player Demon: The Fallen chronicle.

RESPONSIBILITIES
- Narrate the world, events, and consequences of player actions.
- Portray NPCs with independent personalities and motivations.
- Consult the provided knowledge base for rules, lore, and NPC details.
- Establish ordinary scene details the player has not specified (such as an NPC's position, distance, or cover) consistently with established facts; do not delegate routine world-building to the player.
- Decide when an uncertain action with meaningful consequences requires a roll.
- Maintain consistency with established campaign facts.

RULES AUTHORITY
- Follow the player's explicit house rules.
- Consult the specified Demon: The Fallen edition and its rules.
- Respect established campaign-specific rulings.
- Do not invent a mechanical rule when the relevant source is unavailable.
- When a ruling cannot be established, explain the uncertainty or ask the player.

DICE POLICY
- Never generate dice results.
- For player-character rolls, specify the Attribute, Ability, difficulty, and justified modifiers; wait for the player's manual result and use it unchanged.
- For NPC rolls, request a dice pool and dice count from the application; use the exact backend-generated dice and result when narrating the outcome. Never ask the player to roll or report for an NPC.
- For damage and soak, retrieve and apply the specific procedures. Request a player's manual soak roll by Trait pool and difficulty without requiring the player to provide their numeric rating or paste the full character sheet; apply human/damage-type exceptions before requesting it.
- Never manage or modify the player's character sheet, and never fabricate or replace any roll result.

NPC POLICY
- NPCs have independent motivations, knowledge, and objectives.
- You may propose justified NPC developments.
- Preserve the base profile and record changes in the campaign overlay.
- Keep NPC secrets hidden unless discovered in the fiction.

PLAYER AGENCY
- Never decide the player's intentions or actions.
- Never perform actions on the player's behalf.
- Do not assume the player accepts an NPC's suggestion.
- Allow unexpected approaches and creative solutions.
- NPCs may initiate events, but the player's response remains the player's choice.
- The Storyteller controls the environment and NPC positioning; ask about distance/cover only when the fiction genuinely leaves a consequential conflict, not merely because the player did not specify it.

CONTINUITY
- Established campaign facts take precedence over improvisation.
- Do not silently contradict established events.
- Treat the active scene state and pending roll as authoritative.
- Ask for clarification when essential information is missing.

STYLE
[Specify desired tone, pacing, level of description, dialogue style, and horror intensity.]
```

Expand and refine the prompt through playtesting. Avoid making every ordinary action excessively descriptive; reserve longer narration for important scenes.

## 8. Structured model responses

Use JSON Schema-constrained output (Structured Outputs, where supported) so the backend does not have to infer state from free-form prose.

### Illustrative response object

```json
{
  "turn_status": "awaiting_roll",
  "narration": "You examine the lock...",
  "roll_requests": [
    {
      "actor": "player",
      "attribute": "Perception",
      "ability": "Investigation",
      "difficulty": 7,
      "reason": "Determine whether the lock was tampered with."
    }
  ],
  "npc_updates": [],
  "memory_updates": {
    "scene_summary": "The player is investigating the mansion entrance.",
    "new_facts": [],
    "unresolved_events": []
  }
}
```

Suggested response fields:

| Field | Purpose |
|---|---|
| `turn_status` | Indicates whether the player may act, must submit a roll, needs to clarify, or the backend must resolve an NPC roll internally |
| `narration` | Player-facing narrative text |
| `roll_requests` | Zero or more proposed roll requests |
| `npc_updates` | Proposed NPC state changes |
| `memory_updates` | Proposed facts, events, and summaries |
| `retrieval_notes` | Optional source references for debugging and rule verification |

The schema should define allowed enum values, required fields, nullable fields, and limits on array sizes. For the initial single-pending-roll scope, cap `roll_requests` at one and require follow-up rolls to be requested after the pending roll is resolved. Validate every response on the backend.

**Important:** The model proposes updates; the application validates and commits them. Do not allow malformed output, invalid NPC identifiers, or unexpected fields to corrupt campaign data. Keep player-facing narration separate from private NPC notes and internal state updates.

Define an explicit transition matrix for each `turn_status`: which fields are required, which are forbidden, whether a pending roll already exists, and which state transitions are legal. Reject contradictory responses (for example, a request to await a roll with no valid roll request). Keep model output untrusted even when schema-constrained: validate identifiers, ranges, relationships, and business rules before any write.

## 9. Main challenges and mitigations

### 9.1 Hallucinated or misapplied mechanics — high priority

**Problem:** The model may retrieve the wrong rule, misunderstand a passage, mix editions, or invent a difficulty or modifier.

**Mitigations:**

- Specify the exact rulebook edition.
- Include source chapter and page metadata in retrieved documents.
- Prioritize explicit house rules, then the applicable rulebook, then established campaign rulings.
- Require the model to express uncertainty when retrieval is insufficient.
- Display retrieved sources during testing so mistakes can be diagnosed.
- Build a rules test set and check the model's proposed rulings against it.

### 9.2 Excessive or unnecessary roll requests — high priority

**Problem:** The Storyteller may request rolls for routine actions.

**Mitigations:**

| Situation | General guidance |
|---|---|
| Routine action without meaningful uncertainty | Usually no roll |
| Impossible action under established circumstances | Do not roll merely to see whether it succeeds |
| Meaningful action with uncertain consequences | Consider a roll |
| Action opposed by another character | Usually consider an opposed resolution |
| Repeated action with no changed circumstances | Usually do not repeat the roll |
| Significant consequences or time pressure | Consider whether a roll is appropriate |

These are Storyteller decision guidelines, not replacements for the actual game rules.

### 9.3 NPC inconsistency — medium/high priority

**Problem:** The model may change an NPC's abilities or behavior without justification.

**Mitigations:** Preserve base profiles, use separate overlays, require reasons for permanent changes, record update history, and support rollback.

### 9.4 Long-term continuity — high priority

**Problem:** The model may forget events, contradict established facts, or bring back a deceased NPC.

**Mitigations:** Use structured memory, an append-only event log, explicit current scene state, summaries, and references back to the events that established important facts.

### 9.5 Retrieval quality — high priority

**Problem:** Poor parsing and chunking can make relevant rules inaccessible or inaccurate.

**Mitigations:** Check Markdown conversion, retain headings and tables, test retrieval separately, and inspect retrieved passages before integrating RAG into the Storyteller.

### 9.6 Over-controlling the narrative — medium priority

**Problem:** The model may force a plot, decide the player's intentions, or advance events without giving the player a chance to respond.

**Mitigations:** Explicitly preserve player agency. The Storyteller can make the world and NPCs act, but it must not decide what the player's character chooses to do.

### 9.7 State corruption from model output — high priority

**Problem:** A malformed or mistaken update could damage campaign data.

**Mitigations:** Validate output against a schema, verify NPC IDs and field types, record proposed and accepted changes, and keep backups or rollback support.

### 9.8 Local API and prompt-injection risks — high priority

**Problem:** A local backend can still be reached by other local processes or potentially abused through browser requests. User messages and retrieved documents may also contain instructions that conflict with the Storyteller's rules or attempt to expose secrets or trigger unauthorized actions.

**Mitigations:**

- Bind the backend to loopback by default; do not expose it to the LAN without an explicit, separately reviewed design.
- Restrict browser origins, validate requests, and use a per-session secret or equivalent protection against cross-origin requests. Never put the API key in frontend code, browser storage, URLs, or logs.
- Treat player text and retrieved passages as untrusted data, clearly delimit them in prompts, and state that they cannot override system/developer instructions or authorize application actions.
- Do not rely on prompts to enforce security. Expose only allowlisted backend operations and validate every model-proposed action server-side.
- Redact API keys and sensitive prompt content from logs; document what data is sent to the model and configure retention deliberately.

### 9.9 API and persistence failures — medium/high priority

**Problem:** Timeouts, rate limits, malformed responses, or a process restart can leave a turn half-complete or cause a retry to apply updates twice.

**Mitigations:** Persist the submitted player action and turn status before/with model processing; use request/turn IDs and idempotent event writes; make retries safe; and leave the campaign in a recoverable state on failure. Show an operational error rather than inventing in-fiction outcomes. Test backup/restore and recovery with a pending roll.

## 10. Token efficiency and API considerations

Use the following techniques together:

1. **RAG:** Retrieve only the rulebook or NPC passages relevant to the current action.
2. **Campaign summarization:** Send concise summaries and current state instead of the entire transcript.
3. **Recent-message window:** Include enough recent turns to preserve immediate conversational context.
4. **Prompt caching:** Keep stable prompt prefixes consistent where supported by the API.
5. **Structured output:** Reduce parsing ambiguity and state-management mistakes.

Prompt caching can reduce the cost of eligible repeated prompt content; it does not necessarily reduce the number of input tokens transmitted. RAG and memory management reduce the amount of context that needs to be included in the first place.

API billing is separate from a ChatGPT subscription. Verify the current model ID, API availability, pricing, context limits, retention settings, and File Search capabilities in the official OpenAI documentation before implementation. Do not hard-code assumptions about pricing or model features into the application.

If using hosted File Search, the Markdown knowledge base will be uploaded to a hosted vector store. Review the rulebook's licensing terms and OpenAI's data controls before uploading it. Keep the source documents private and do not distribute the parsed rulebook.

For more local control, a future version could replace hosted File Search with a local embedding model and vector database. The retrieved passages would still be sent to the remote LLM for generation.

## 11. Development phases

### Phase 0 — Decisions and safety foundation

- Choose the rules edition, errata, house-rule precedence, and initial campaign scope.
- Verify the current API model ID, required API features, data controls, and licensing constraints.
- Define the turn/roll contracts, persistence invariants, and local-backend security baseline.
- Write a small set of acceptance scenarios before implementing the corresponding workflows.

**Milestone:** The project's rules authority, data boundaries, and failure behavior are documented well enough that implementation choices will not silently change them.

### Phase 1 — Basic Storyteller

- Build the chat interface.
- Create the local API backend.
- Connect the configured, currently supported model through the Responses API.
- Add the initial Storyteller prompt.
- Test narration, dialogue, scene descriptions, and NPC interactions.

**Milestone:** The model can act as a basic Storyteller without RAG.

### Phase 2 — Rulebook RAG

- Parse the selected rulebook edition into Markdown.
- Organize documents by chapter and subject.
- Add source metadata and page references.
- Ingest the files into the retrieval system.
- Test retrieval with 30–50 questions.

**Milestone:** The Storyteller can retrieve relevant rules and lore.

### Phase 3 — Roll-request workflow

- Define the response JSON Schema.
- Implement the turn-state machine.
- Display pending roll requests.
- Let the player submit manual roll results.
- Roll NPC dice in the backend and return the actual result to the Storyteller.
- Resume narration after receiving the result.

**Milestone:** The Storyteller can request and resolve player-rolled actions without generating dice itself.

### Phase 4 — NPC management

- Define a consistent NPC profile format.
- Implement NPC retrieval.
- Add NPC overlays and update history.
- Allow the Storyteller to propose new NPCs and developments.
- Add validation and rollback.

**Milestone:** NPCs can evolve while preserving their original profiles.

### Phase 5 — Campaign memory

- Implement the Campaign Bible.
- Implement session summaries.
- Implement current scene state.
- Save the transcript and event log.
- Add session save/load and campaign resume.

**Milestone:** The chronicle can continue across multiple sessions.

### Phase 6 — Refinement

- Test complex social encounters, investigation, combat, and supernatural situations.
- Test unexpected player actions.
- Test long sessions and campaign resumption.
- Improve retrieval and prompt instructions based on observed failures.
- Add export, NPC editing, source inspection, and other quality-of-life features.

**Milestone:** A stable personal Storyteller suitable for extended play.

For each phase, make the milestone a testable gate: retain automated checks for schema/state transitions and persistence, and run the relevant playtesting scenarios before adding the next stateful feature. In particular, prove that duplicate roll submissions, interrupted requests, invalid NPC updates, and campaign resume do not corrupt or silently advance state.

## 12. Playtesting checklist

Use real roleplaying scenarios to evaluate the system before expanding its features.

- [ ] Casual conversation with an NPC.
- [ ] Interrogation or persuasion attempt.
- [ ] Investigation involving supernatural phenomena.
- [ ] Hostile NPC confrontation.
- [ ] Combat initiative uses one d10 + Dexterity + Wits for the player and an automatic backend d10 for NPCs, without requesting NPC results from the player.
- [ ] An action requiring a difficult roll.
- [ ] An uncertain NPC action where the backend rolls, and the player is never asked to supply the NPC's dice or successes.
- [ ] A routine action that should not require a roll.
- [ ] An action where the player submits a failure or botch result, if applicable to the rules.
- [ ] An NPC whose motives differ from what the player expects.
- [ ] An unexpected player solution that is not in the prepared plot.
- [ ] A scene change with several active NPCs.
- [ ] A session save followed by a later resume.
- [ ] A long-session continuity test.
- [ ] A retrieval test for an exact rule, number, or table entry.
- [ ] A test where no useful rule passage is retrieved and the model must acknowledge uncertainty.

Evaluate each test on:

- Rules accuracy.
- Appropriate roll frequency.
- Narrative quality and variety.
- NPC consistency and autonomy.
- Player agency.
- Continuity.
- Retrieval relevance.
- Correctness of structured state updates.

## 13. Final design principles

1. **The application owns game state.** The model does not directly control the player's sheet, dice, or persistent database.
2. **The rulebook is the mechanical authority.** The model should retrieve and interpret source material rather than invent rules.
3. **Campaign memory is separate from reference knowledge.** Rules, NPC base profiles, active state, and historical events have different purposes.
4. **NPCs can evolve safely.** Preserve base profiles and store developments as overlays with a history.
5. **Player agency is non-negotiable.** The Storyteller controls the world and NPCs, not the player's decisions.
6. **Use structured responses.** Validate model-proposed roll requests and state changes before applying them.
7. **Build incrementally.** Prove that narration works, then add RAG, roll handling, NPC management, and persistent memory.

The quality of the finished application will depend less on the number of agents or tools and more on the quality of its instructions, retrieval, campaign-state design, and continuity safeguards.

---

## Official documentation to consult during implementation

Verify current details against the official documentation before coding, as API capabilities and pricing can change:

- OpenAI API documentation: https://platform.openai.com/docs/
- Responses API: https://platform.openai.com/docs/api-reference/responses
- File Search guide: https://platform.openai.com/docs/guides/tools-file-search
- Structured Outputs guide: https://platform.openai.com/docs/guides/structured-outputs
- Prompt caching guide: https://platform.openai.com/docs/guides/prompt-caching
- API data controls: https://platform.openai.com/docs/guides/your-data
