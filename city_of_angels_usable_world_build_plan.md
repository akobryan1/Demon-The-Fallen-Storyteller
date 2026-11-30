# City of Angels: Usable World-Build Plan for an AI Demon: The Fallen Storyteller

**Purpose:** Turn *Demon: City of Angels* into a structured, reusable world that an LLM Storyteller can use to run both open-world chronicles and classic campaigns with a central plot or metaplot.

**Current source reviewed:** `City of Angels (Revised).pdf` (126-page PDF; White Wolf copyright page identifies the book as © 2003).

**Status of this document:** This is an extraction and implementation plan, not a completed transcription or a finished campaign setting. It identifies what to extract, how to structure it, how the Storyteller should use it, and how to test the result.

---

## 1. The end goal: a world that can generate stories

Do not approach this as a task to convert a 126-page book into one large Markdown file. The goal is to create a **playable world model**: a compact, structured representation of the setting that tells the AI:

- What exists in the world?
- Where are things and people located?
- Who holds power, and how is that power maintained?
- What does each important NPC or faction want?
- What are they doing to get it?
- What secrets, rivalries, debts, and unresolved problems connect them?
- What could happen if the player does nothing?
- What opportunities could draw the player into these events?
- Which details are established setting facts, which are uncertain, and which may be invented?

The Storyteller should be able to use this world in two ways:

### Open-world campaign

There is no mandatory central plot. The city has people, factions, agendas, secrets, conflicts, and opportunities. The Storyteller develops scenes and plots from the player's actions and from the independent activity of the world's inhabitants.

### Classic campaign

The Storyteller selects or creates a campaign premise from the same world material. It develops a central conflict or metaplot, supporting story arcs, clues, hooks, and possible consequences. The central plot is coherent, but the player is not forced through a fixed sequence of scenes or outcomes.

**Core principle:** Build one reusable world. A campaign is a separate layer placed on top of that world. Do not permanently rewrite the world when a particular campaign changes it.

---

## 2. What the uploaded book already gives you

The book's own introduction says that some of its concepts—particularly the infernal court and renegades—can be applied to other settings and stories. It also describes the book as a setting resource and explains the purpose of its five chapters. This makes it suitable as both a Los Angeles setting and a source of reusable campaign structures.

Use the chapter structure as your extraction roadmap. The page ranges below refer to **PDF page numbers**, not the printed page numbers at the bottom of the book.

| PDF pages | Chapter | What it contributes to the world |
|---|---|---|
| 7–10 | Introduction | Themes, mood, premise, intended use of the setting |
| 11–28 | Chapter One: After the Fire | Los Angeles history and geography, city conditions, Devil's Night aftermath, Earthbound activity, mortal institutions and locations |
| 29–48 | Chapter Two: Broken Wings | Infernal Court, Blood Court, Earthbound and Lucifer situation, Houses, factions, faction-specific story ideas, and five chronicle seeds |
| 49–92 | Chapter Three: Behind the Mask | Detailed profiles of major NPCs, supporting/minor characters, bit players, histories, affiliations, and game statistics |
| 93–114 | Chapter Four: The Infernal Court | Court hierarchy, rulership and regency, retinues, five ministries, court procedures, crime and punishment, mortal relations, and outside threats |
| 115–126 | Chapter Five: Lost Souls | Renegades, life outside the court, their beliefs and motives, ways of helping other Fallen, and examples of outsider characters |

### Important setting baseline

*City of Angels* presents a specific World of Darkness version of Los Angeles in the aftermath of the fictional Devil's Night earthquake and riots, following Lucifer's public manifestation. It is not a contemporary real-world Los Angeles reference guide. Treat its population figures, institutions, social conditions, technology, named real-world establishments, and political context as part of its **source-era setting snapshot** unless you deliberately update or replace them.

Before extracting details, decide which baseline you intend to use:

1. **Sourcebook baseline:** Use the setting as presented in the book, including its period and fictional events.
2. **Adapted baseline:** Preserve the supernatural structure and important NPC/faction concepts, but update selected mortal-world details.
3. **Alternate continuity:** Use the book as inspiration, deliberately changing major events or outcomes.

Record this choice in a `world_config.md` file. Do not let the model silently mix these options.

### Preserve deliberate uncertainties

Some setting matters are intentionally left open for the Storyteller. The book explicitly leaves possible answers about Lucifer's whereabouts and current intentions to the Storyteller. Do not turn an open question into a settled fact during extraction. Store it as an unresolved setting choice with possible interpretations.

---

## 3. Architecture: five layers of world information

Build the world as five connected layers.

### Layer A — Setting Bible

Defines the stable environment:

- Premise and chronology
- City overview and atmosphere
- Districts and important locations
- Mortal society and institutions
- Supernatural society
- Historical events
- Established setting facts and unresolved questions

### Layer B — World Entities

Defines the people and groups operating in the setting:

- NPCs
- Factions
- Houses and political affiliations
- Infernal courts and their offices
- Renegade groups
- Mortal organizations and institutions
- Locations and important objects

### Layer C — World Dynamics

Defines what those entities are trying to do:

- NPC goals and agendas
- Faction objectives
- Court politics
- Alliances and rivalries
- Current operations
- Threats and developing crises
- Conditions that cause plans to advance, change, or fail

### Layer D — Plot and Hook Library

Defines reusable story material:

- Short plot hooks
- Mysteries and investigations
- Political conflicts
- Antagonist schemes
- Moral dilemmas
- Relic and artifact searches
- Chronicle seeds
- Long-term plot frameworks

### Layer E — Campaign Overlay

Stores what is true in one particular playthrough:

- Campaign premise and selected metaplot
- Active and dormant plotlines
- NPC and faction state changes
- Secrets discovered by the player
- Campaign timeline and event log
- Consequences of player choices
- Original content introduced during play

The World Bible should remain reusable. The Campaign Overlay records campaign-specific changes.

---

## 4. Extraction plan by chapter

## Phase 0 — Set the world rules before extraction

Create `worlds/los_angeles/world_config.md` before extracting NPCs or plots.

Record:

- `world_id`: `los_angeles`
- Source: *City of Angels*
- Source publication/copyright context: 2003
- Chosen continuity: sourcebook / adapted / alternate
- Starting date or in-world period
- Whether Devil's Night and Lucifer's manifestation have already occurred
- Whether the two courts are active as written, altered, or replaced
- Which setting questions remain intentionally unresolved
- Which real-world details are retained, updated, or discarded
- Any campaign-specific house rules or content boundaries

Do not decide all mysteries and uncertainties now. The purpose is to distinguish **known facts** from **unanswered Storyteller choices**.

**Deliverable:** `world_config.md` plus a short `world_overview.md`.

## Phase 1 — Chapter One: After the Fire (PDF pages 11–28)

**Goal:** Make Los Angeles playable as a place, not just a name on the campaign screen.

Extract the following.

### 1.1 City identity and atmosphere

Record:

- The central contrasts that define the city
- Main themes: faith, ambition, redemption, myth versus reality, public image versus private suffering
- The mood of the setting and how it should affect narration
- The importance of entertainment, celebrity, wealth, and media influence
- The impact of disaster, social division, corruption, and rebuilding

Create `setting/los_angeles_overview.md`.

### 1.2 Historical timeline

Extract important events, not every historical paragraph. For each event, record:

- Date or approximate period
- What happened
- Who or what was involved
- Mortal consequences
- Supernatural significance, if any
- Whether the event is public knowledge, hidden knowledge, or disputed
- Which later NPCs, factions, or locations are connected to it

Keep real-world historical background separate from fictional supernatural events.

Create `setting/timeline.md`.

### 1.3 Geography and districts

For each region or district described in the book, extract:

- General character and atmosphere
- Social and economic conditions as represented in the sourcebook's era
- Important institutions and landmarks
- Supernatural presence or known influence
- NPCs and factions associated with it
- Reasons to visit
- Possible dangers, opportunities, and story uses

The book discusses areas including the coast, Santa Monica, Malibu, Venice, Marina del Rey, Catalina Island, Beverly Hills, Hollywood, West Hollywood, Pasadena, Burbank, downtown Los Angeles, and other locations. Use the actual source text to decide which deserve individual district files and which should be grouped under a broader region.

Create one file per significant district, plus `locations_index.md`.

### 1.4 Important locations

Do not extract a location simply because it is mentioned. Prioritize places that have at least one of these properties:

- A named NPC is based there.
- A faction or court uses it.
- It contains a secret, clue, relic, resource, or threat.
- It is a likely meeting place, sanctuary, territory, or contested site.
- It offers a recurring scene opportunity.

For every important location, record public description, actual supernatural significance, known occupants, controlling faction, security, secrets, and story uses.

### 1.5 Mortal society and institutions

Extract the parts of the mortal world that can produce stories or affect the Fallen:

- City government and political influence
- Police, law enforcement, and public institutions
- Entertainment companies and media networks
- Universities, museums, libraries, religious groups, businesses, and community organizations
- Gangs and other local power networks where described
- Reconstruction, public disorder, and other social pressures

Treat these as playable institutions, not background decoration. They can be allies, targets, investigators, assets, sources of information, or collateral in a supernatural conflict.

**Deliverables:**

- `setting/los_angeles_overview.md`
- `setting/timeline.md`
- `setting/districts/*.md`
- `locations/*.md`
- `organizations/mortal/*.md`

## Phase 2 — Chapter Two: Broken Wings (PDF pages 29–48)

**Goal:** Understand the city's active supernatural conflicts and turn them into a usable source of plot.

This chapter is especially important. It presents the Infernal Court, Blood Court, Earthbound activity, Lucifer's situation, the Houses and factions, and Storyteller-oriented plot material.

### 2.1 Build a political situation map

Extract the two courts as separate political organizations. For each court, record:

- Leader and claimed authority
- Ministers and their offices
- Public purpose and actual political function
- Important supporters
- Hidden opposition or internal friction
- Relationship with other factions
- Relationship with the other court
- Resources and areas of influence
- Current vulnerabilities
- What the court is attempting to accomplish

Do not flatten the courts into two simple teams. Record the competing interests and private agendas that make their members disagree with their own leadership.

### 2.2 Extract Earthbound and other major supernatural threats

For every major threat, record:

- Identity and nature
- Location or sphere of influence
- Servants, cults, thralls, and mortal connections
- Long-term objective
- Current plan
- Methods and resources
- Rivals and obstacles
- What the threat is doing now
- What changes if it is left alone
- Signs or clues by which the player might discover it

Keep the actual antagonist plan in Storyteller-only information. Do not reveal it through normal player-facing retrieval.

### 2.3 Record Lucifer-related uncertainties

Extract the facts established by the source and separately list the questions the book leaves to the Storyteller. In particular, do not automatically select one interpretation of Lucifer's whereabouts, intentions, or role after his manifestation.

Create `secrets_and_open_questions/lucifer_questions.md` or an equivalent record.

### 2.4 Extract Houses and factions as playable forces

The book discusses House-specific story opportunities and the major faction ideologies and activities in Los Angeles. For each relevant House or faction, record:

- Core worldview and priorities
- What attracts its members to Los Angeles
- What it wants from the city
- Typical methods
- Important members
- Allies and rivals
- Internal disagreements
- Plot opportunities suggested by the book

Do not assume every member of a House shares one faction or one agenda. Record an NPC's House and faction as separate fields.

### 2.5 Turn the five chronicle seeds into reusable plot frameworks

Chapter Two includes five chronicle seeds:

1. **The Treasure Hunt**
2. **Kingmaker**
3. **A Small Matter of Rebellion**
4. **The Blood Feud**
5. **The Morningstar Mystery**

For each, extract the underlying conflict rather than copying its original scene sequence. Record:

- Core premise
- Key NPCs and factions
- What each participant wants
- Inciting situations or possible entry points
- Important clues and information sources
- Escalation options
- Complications and reversals
- Multiple possible outcomes
- Changes to the city if the player succeeds, fails, or ignores it
- Which elements can be reused independently

Treat these as **plot frameworks**, not mandatory campaigns. They are especially useful for classic campaigns, but their components can also become optional hooks in open-world mode.

**Deliverables:**

- `politics/courts/*.md`
- `factions/*.md`
- `threats/earthbound/*.md`
- `secrets_and_open_questions/*.md`
- `plot_library/chronicle_seeds/*.md`

## Phase 3 — Chapter Three: Behind the Mask (PDF pages 49–92)

**Goal:** Turn the NPC roster into an interconnected cast with independent motives.

The chapter contains major character profiles, minor players, and bit players. Use a tiered extraction approach, but do not discard a character merely because their statblock is small.

### 3.1 NPC priority tiers

| Tier | Use | Extraction depth |
|---|---|---|
| A — Major movers | Leaders, ministers, major antagonists, important power brokers, and NPCs tied to major conflicts | Full profile, agenda, secret, relationships, resources, location, statblock, and story hooks |
| B — Supporting cast | Regular contacts, lieutenants, allies, rivals, and named figures connected to important locations | Identity, role, personality, motives, connections, current activity, and available stats |
| C — Bit players | Minor characters and potential random encounters | Short identity, role, location, affiliation, one distinguishing trait, and possible use |

### 3.2 Extract more than the biography

For every Tier A and Tier B NPC, record:

- Celestial name and mortal identity/host, where provided
- House, faction, court, ministry, and other affiliations
- Public role and private role
- Personality and behavioral tendencies
- History relevant to present motives
- Primary and secondary goals
- Fears, loyalties, prejudices, and pressure points
- Secrets and concealed actions
- Known allies, rivals, enemies, dependents, and patrons
- Territory, assets, influence, thralls, or other resources
- Current agenda and next intended action
- What could make the NPC change course
- What the player could learn or experience through this NPC
- Full source statblock, if provided
- Source page and confidence/status labels

### 3.3 Capture knowledge boundaries

For every significant secret, identify who knows it. Distinguish:

- What is publicly known
- What the NPC believes
- What the NPC knows to be true
- What the NPC suspects
- What the Storyteller knows but the NPC does not
- What remains unknown or undecided

An NPC should not act on information they do not possess. The model knows the NPC's full profile, but the NPC's dialogue and behavior must respect their individual knowledge.

### 3.4 Preserve statblocks separately

Store the original statblock as source data. Do not blend it into a narrative biography. Your Storyteller may propose a campaign-specific change, but the base statblock should remain intact. Record modifications in a campaign overlay, with a reason and a link to the event that caused the change.

### 3.5 Build NPC relationship links

Whenever an NPC is connected to another NPC, faction, court, location, secret, or plot, record that connection explicitly. Do not rely on the LLM to rediscover relationships from long biographies.

**Deliverables:**

- `npcs/major/*.md`
- `npcs/supporting/*.md`
- `npcs/bit_players/*.md`
- `relationships/npc_relationships.json` or equivalent relational tables

## Phase 4 — Chapter Four: The Infernal Court (PDF pages 93–114)

**Goal:** Give the Storyteller a working model of how infernal political society operates.

This chapter should become both a reference document and a set of reusable world-simulation rules.

Extract:

- Historical legion and rank structure as background
- Modern infernal courts and relationships between higher and lower courts
- Rulership, authority, succession, and regency
- Noble retinues and the responsibilities of leaders toward their followers
- The tyrant's responsibilities and limits
- The pentarchy and functions of the five ministries
- Lower-rank demons and how they fit into court society
- Court traditions, obligations, and protocols
- Crime, punishment, and enforcement
- Political opportunities and dangers
- Court relationships with mortals and mortal institutions
- Threats from renegades, demon-hunters, Earthbound, and other supernatural forces
- The relationship between faith, belief, and the court's wider purpose

### 4.1 Model each ministry as an operational office

The court's five ministries should not be stored only as labels. For each one, extract:

- Formal responsibility
- Actual responsibilities in the Los Angeles court
- Current officeholder and lieutenants
- Information or resources it controls
- What it monitors
- What it can authorize or enforce
- Its internal weaknesses and political incentives
- Typical story situations it creates

Keep the general court rules separate from the specific people currently occupying each post. A new campaign or alternate continuity may change the officeholder without changing the office itself.

### 4.2 Capture court procedures as reusable rules

Translate procedural information into concise operational notes. For example:

- How a new Fallen might enter or be received by a court
- How a dispute might be handled
- How a court learns about a threat
- How a minister might report, conceal, or manipulate information
- How a leader might be challenged or replaced
- What happens when a retainer breaks an obligation

These notes will help the Storyteller create plausible political consequences rather than improvising court behavior from scratch every time.

**Deliverables:**

- `politics/court_system.md`
- `politics/ministries/*.md`
- `politics/court_procedures.md`
- `politics/ranks_and_retinues.md`

## Phase 5 — Chapter Five: Lost Souls (PDF pages 115–126)

**Goal:** Make the world larger than the ruling courts.

The renegades are important because they provide alternatives to joining or obeying the court. They can become allies, mentors, rivals, ideological opponents, or a parallel network of influence.

Extract:

- Why a Fallen might remain outside the court
- Differences between the renegades and court society
- How outsiders survive without court protection or resources
- Their beliefs about humanity, freedom, Torment, and redemption
- Their relationships with members of their own House and other Houses
- How they discover and approach newly returned Fallen
- How they recruit, mentor, or protect other outsiders
- How a renegade might interact with the player
- Named renegade characters and their own goals
- Story opportunities arising from isolation, independence, and ideological conflict

Do not model renegades as one unified faction. Their shared position outside the court does not mean they agree with one another.

**Deliverables:**

- `renegades/renegade_society.md`
- `renegades/characters/*.md`
- `renegades/ideas_and_hooks.md`

---

## 5. Standard data templates

Use consistent templates so that the LLM and your application can interpret records predictably.

### 5.1 Source note template

Use this for every extracted fact or group of related facts.

```yaml
id: source_note_001
source_book: City of Angels
source_pdf: City of Angels (Revised).pdf
source_pdf_pages: [29, 30]
source_section: Broken Wings / The Infernal Court
record_type: sourced_fact
summary: "Paraphrased statement of the information."
related_entities: []
canon_status: established
certainty: explicit
notes: "Keep any ambiguity or alternative interpretation here."
```

Use `record_type` values such as:

- `sourced_fact`
- `source_opinion_or_rumor`
- `storyteller_suggestion`
- `open_question`
- `derived_relationship`
- `ai_created`
- `player_established`

### 5.2 NPC template

```yaml
id: npc_001
world_id: los_angeles
name:
celestial_name:
mortal_identity:

classification:
  house:
  faction:
  court:
  ministry:
  rank:
  tier: A

public_profile:
  appearance:
  occupation:
  public_persona:
  public_reputation:
  publicly_known_facts: []

private_profile:
  personality:
  history:
  beliefs:
  fears: []
  loyalties: []

motivations:
  primary_goal:
  secondary_goals: []
  long_term_ambition:
  current_problem:

agenda:
  current_objective:
  current_plan: []
  next_intended_action:
  resources: []
  obstacles: []
  triggers_for_change: []
  if_unopposed:
  if_opposed:

secrets:
  - id: secret_001
    truth:
    who_knows: []
    who_suspects: []
    discovery_clues: []
    reveal_conditions: []

relationships:
  allies: []
  rivals: []
  enemies: []
  patrons: []
  dependents: []

knowledge:
  knows: []
  suspects: []
  believes_but_is_wrong_about: []
  does_not_know: []

resources:
  territory: []
  mortal_connections: []
  influence:
  assets: []
  thralls_or_followers: []

statblock:
  source_reference:
  base_stats: {}

story_utility:
  possible_hooks: []
  likely_player_relationships: []
  possible_developments: []

provenance:
  source_book: City of Angels
  source_pdf_pages: []
  canon_status: established
  confidence: high
```

### 5.3 Faction template

```yaml
id: faction_001
world_id: los_angeles
name:
category: Fallen faction / mortal organization / other
ideology:
  core_beliefs: []
  view_of_humanity:
  view_of_the_fallen:
  view_of_other_factions: {}

objectives:
  immediate: []
  long_term: []
methods: []
resources: []
territories: []
leadership: []
important_members: []
allies: []
rivals: []
enemies: []
internal_conflicts: []
current_operations: []
what_happens_if_unopposed:
possible_player_entry_points: []
provenance:
  source_pdf_pages: []
  canon_status: established
```

### 5.4 Location template

```yaml
id: location_001
world_id: los_angeles
name:
location_type:
district:

public_description:
  atmosphere:
  notable_features: []
  mortal_activity:

supernatural_significance:
  known_factions: []
  known_npcs: []
  territory_or_control:
  hidden_features: []

access_and_security:
  public_access:
  security:
  barriers_or_dangers: []

story_uses:
  likely_encounters: []
  possible_hooks: []
  resources_or_clues: []

provenance:
  source_pdf_pages: []
  canon_status: established
```

### 5.5 World agenda template

An agenda is what an NPC or faction is actively trying to accomplish. It is not a scene-by-scene script.

```yaml
id: agenda_001
world_id: los_angeles
owner_id: npc_001
# or faction_001
objective:
importance: high
status: active

motivation:
current_plan:
  - step: 1
    action:
    target:
    expected_result:

resources: []
allies: []
obstacles: []
known_to_player: false

advance_when:
  - trigger:
    result:

change_course_when:
  - condition:
    response:

if_unopposed:
if_player_interferes:
possible_outcomes: []
linked_plot_ids: []
last_advanced_at:
provenance:
  source_pdf_pages: []
  canon_status: established_or_campaign_created
```

### 5.6 Plot hook template

A hook is the player's possible entry point, not the whole explanation.

```yaml
id: hook_001
world_id: los_angeles
title:
category: investigation / politics / horror / personal / artifact / other
status: available

player_facing_premise:
initial_contact:
visible_problem:
possible_first_scene:

storyteller_only:
  underlying_truth:
  involved_npcs: []
  involved_factions: []
  linked_secrets: []
  linked_agendas: []
  clues: []
  complications: []
  escalation_options: []
  possible_outcomes: []

player_agency:
  ways_to_engage: []
  ways_to_ignore:
  consequences_if_ignored:

provenance:
  source_pdf_pages: []
  origin: sourcebook / AI-generated / player-created
```

### 5.7 Plot framework / chronicle seed template

```yaml
id: plot_001
title:
origin: sourcebook_seed / adapted_seed / original
central_conflict:
central_question:

principal_participants: []
competing_objectives: []

underlying_situation:
inciting_options: []
possible_revelations: []
clue_network: []
complications: []

escalation_phases:
  - phase: 1
    pressure:
    possible_events: []
  - phase: 2
    pressure:
    possible_events: []
  - phase: 3
    pressure:
    possible_events: []

possible_end_states: []
ways_player_can_change_the_conflict: []
what_happens_if_ignored:
linked_hooks: []
linked_agendas: []
source_pdf_pages: []
```

---

## 6. Canon, uncertainty, and creative freedom

This is essential for the Storyteller to be creative without corrupting the setting.

Use these content classes:

| Class | Meaning | AI permissions |
|---|---|---|
| `established` | Explicitly stated by the selected source or established in campaign play | Preserve; do not silently contradict |
| `inferred` | A reasonable connection derived from several established facts | Use cautiously; do not present as certain without support |
| `open_question` | The source deliberately leaves the matter undecided | May propose alternatives; do not silently choose unless campaign setup authorizes it |
| `rumor` | A claim believed by characters but not necessarily true | Attribute to the source of the rumor; may be false |
| `storyteller_option` | A possible interpretation or idea offered by the sourcebook | Treat as an option, not settled canon |
| `campaign_created` | Original content added for this campaign | Valid campaign continuity after introduction/approval |
| `player_established` | A fact or decision supplied by the player during play | Preserve as campaign fact unless intentionally revised by the player |

Also separate three knowledge scopes:

1. **World truth:** What is actually true in the setting.
2. **Character knowledge:** What an NPC knows, believes, or suspects.
3. **Player knowledge:** What has been revealed to the player through play.

The model may need access to all three, but player-facing narration must not expose Storyteller-only information automatically.

### AI creative license

Give the Storyteller permission to:

- Create new NPCs, mortal contacts, minor organizations, and locations when appropriate.
- Give existing NPCs new plans consistent with their established motives.
- Create hooks from existing secrets, faction conflicts, and location details.
- Expand an unresolved situation into a plot or metaplot.
- Propose new relationships or developments when they do not contradict established facts.

Require it to:

- Preserve established sourcebook facts and campaign facts.
- Label its own inventions as `campaign_created`.
- Avoid converting speculation into fact without a reason.
- Record major changes as campaign events.
- Avoid giving NPCs knowledge they do not possess.
- Never treat a hypothetical plot pitch as an event that has already happened.

---

## 7. Turn the setting into a living world

A static list of NPCs is not enough. The Storyteller needs to know what those NPCs and factions are doing between scenes.

### 7.1 Give important actors agendas

Every major NPC and faction should have:

- A primary goal
- A motive for pursuing it
- A current plan
- Resources and allies
- Obstacles and vulnerabilities
- A next likely action
- Conditions that could change the plan
- A likely outcome if nobody interferes

The goal is not to simulate every citizen. Give detailed agendas to major actors and lightweight activity notes to supporting actors.

### 7.2 Use event-driven world advancement

Do not ask the LLM to simulate the entire city after every player message. Advance the world at meaningful points:

- A meaningful amount of in-world time passes.
- The player finishes a major scene.
- A plot reaches a trigger condition.
- An important NPC learns new information.
- The player directly changes a faction's resources or plans.
- The player ignores a developing threat for a meaningful period.

At a world-advancement point, ask the Storyteller to review only active agendas and relevant triggers. It should propose a small number of plausible developments, not generate a random disaster every time.

### 7.3 Track clocks only where useful

Use hidden progress tracks for long-running developments such as a political takeover, a recruitment drive, an investigation, an impending ritual, or a growing supernatural threat.

A clock should define:

- What the clock represents
- Its current progress
- What advances it
- What can slow or reverse it
- What happens when it completes
- Whether the player can discover signs of its progress

Do not turn every NPC goal into a clock. Use clocks for threats or projects whose progress matters over time.

### 7.4 Let plots emerge from relationships

Prefer combining existing elements before inventing an unrelated conspiracy. A compelling emergent plot can be created by linking:

- One NPC's ambition
- Another NPC's secret
- A faction's strategic objective
- A location or resource both sides need
- A mortal institution that becomes involved

This gives the Storyteller an interconnected world rather than a sequence of unrelated encounters.

---

## 8. Two campaign modes using the same world

## 8.1 Open-world mode

### Inputs at campaign start

- Selected world and continuity
- Player character's starting situation
- Starting district or location
- Relevant known contacts
- Desired tone or content boundaries
- Whether the player wants an initial hook or a quiet sandbox opening

### Storyteller setup

1. Load the World Overview and selected continuity rules.
2. Retrieve the starting location and its relevant NPCs/factions.
3. Identify active agendas that could plausibly affect the starting area.
4. Prepare several possible entry points without requiring the player to choose one.
5. Keep unrelated world agendas in the background.
6. Begin play and let player decisions determine which plots become active.

### Runtime behavior

- No mandatory central plot.
- Generate hooks from current world conditions.
- Let NPC and faction agendas progress when appropriate.
- Track active, dormant, resolved, and abandoned plotlines.
- Allow the player to ignore major conflicts without the world freezing.

## 8.2 Classic campaign mode

### Inputs at campaign start

- Selected world and continuity
- Desired campaign tone or theme
- Starting position of the player character
- Optional selected chronicle seed or plot hook
- Desired prominence of politics, horror, mystery, conflict, or personal drama

### Storyteller setup

Ask the AI to construct a campaign proposal using existing world material:

1. Select one central conflict based on established faction or NPC agendas.
2. Identify a principal antagonist or opposing force, but avoid making every problem trace back to one villain.
3. Connect two or more supporting agendas to the central conflict.
4. Establish a hidden truth, mystery, or escalating threat.
5. Create several independent hooks that can lead into the central conflict.
6. Define a small number of possible escalation phases.
7. Define multiple possible end states, including outcomes where the player fails, walks away, changes sides, or transforms the conflict.
8. Identify what happens if the player does not intervene.

The Storyteller may present the premise for approval, or automatically instantiate it if the player has asked for that behavior.

### Important rule

A metaplot is a framework of motives, pressures, and possible developments—not a script. Do not pre-write exact scenes the player must experience. NPCs should react to the player's actions, and the campaign should be allowed to diverge.

---

## 9. Recommended folder structure

Keep sourcebook-derived world content separate from campaign-specific changes.

```text
campaign_data/
│
├── worlds/
│   └── los_angeles/
│       ├── world_config.md
│       ├── world_overview.md
│       ├── timeline.md
│       ├── source_index.md
│       │
│       ├── setting/
│       │   ├── mortal_society.md
│       │   ├── districts/
│       │   └── locations/
│       │
│       ├── politics/
│       │   ├── court_system.md
│       │   ├── courts/
│       │   ├── ministries/
│       │   ├── court_procedures.md
│       │   └── ranks_and_retinues.md
│       │
│       ├── factions/
│       ├── npcs/
│       │   ├── major/
│       │   ├── supporting/
│       │   └── bit_players/
│       │
│       ├── renegades/
│       ├── threats/
│       │   └── earthbound/
│       ├── secrets_and_open_questions/
│       ├── relationships/
│       └── agendas/
│
├── plot_library/
│   ├── hooks/
│   ├── investigations/
│   ├── political_conflicts/
│   ├── supernatural_horror/
│   └── chronicle_seeds/
│
└── campaigns/
    └── campaign_001/
        ├── campaign_config.md
        ├── campaign_overview.md
        ├── metaplot.md
        ├── active_plots.md
        ├── campaign_timeline.md
        ├── npc_state.json
        ├── faction_state.json
        ├── discovered_secrets.md
        └── event_log.jsonl
```

This is a logical structure; your actual app can store records in SQLite and export Markdown. The key point is the separation between reusable world data and campaign state.

---

## 10. RAG and application integration

RAG should retrieve descriptive knowledge. A structured database should remain the source of truth for entities and changing state.

### 10.1 Suggested knowledge collections

If your current RAG system supports separate collections/vector stores, use:

1. **World Setting:** overview, timeline, districts, locations, mortal society.
2. **World Entities:** NPCs, factions, courts, ministries, renegades, threats.
3. **Plot Library:** hooks, mysteries, chronicle seeds, and plot frameworks.
4. **Campaign Memory:** session summaries and relevant campaign history, indexed separately from the reusable world.

If multiple vector stores are inconvenient, one store with robust metadata filters is acceptable.

### 10.2 Metadata

Every document should include as much of the following as applies:

```yaml
world_id: los_angeles
campaign_id: null
entity_id: npc_001
document_type: npc
source_book: City of Angels
source_pdf_pages: [49, 50]
canon_status: established
information_scope: storyteller_only
related_entities: [faction_001, location_002]
```

Possible `document_type` values:

- `world_overview`
- `timeline_event`
- `district`
- `location`
- `npc`
- `faction`
- `court`
- `ministry`
- `renegade`
- `threat`
- `secret`
- `agenda`
- `plot_hook`
- `plot_framework`

### 10.3 Use direct entity lookup as well as RAG

Do not rely only on semantic search to locate a named NPC or faction. When the player mentions a known character, location, or organization, resolve its ID directly from your database, then retrieve its profile and connected records.

Use RAG for questions such as:

- What is the atmosphere and significance of this district?
- What sourcebook material is relevant to this supernatural situation?
- Which plots or hooks relate to this kind of conflict?

Use structured lookup for questions such as:

- Who is NPC 001 allied with?
- Which faction does this NPC belong to?
- What is the current status of this NPC?
- Which agendas are active?
- What secrets has the player discovered?

### 10.4 Assemble a compact context pack

For each Storyteller turn, the backend should normally provide:

- World overview (short and stable)
- Current continuity rules
- Current campaign summary
- Current scene and location
- Relevant recent conversation
- Active NPCs and their current state
- Relevant faction/court information
- Relevant agendas and plotlines
- Retrieved sourcebook passages or world records
- Knowledge restrictions for NPCs and the player

Do not inject the entire city database into each prompt. Retrieve the material relevant to the current action.

### 10.5 Distinguish source data from current campaign state

For example, the sourcebook may describe an NPC as a minister. In one campaign, the player may depose that NPC. The base world record should remain unchanged; the campaign overlay should record that the NPC has been removed from office.

When building context, the application should combine:

`base_world_record + campaign_override = current_campaign_truth`

The campaign override takes precedence only for that campaign.

---

## 11. Extraction workflow: how to create each record

Use this process for every chapter and entity.

1. **Read the source section.** Do not rely solely on an automated PDF-to-text export where the two-column layout, statblocks, tables, or names may be misread.
2. **Create a source note.** Record the PDF page and section for each important detail.
3. **Paraphrase into the relevant template.** Keep the record concise and functional. Avoid copying long passages verbatim.
4. **Separate fact from interpretation.** Mark facts, rumors, open questions, and Storyteller suggestions.
5. **Create entity links.** Link every named NPC, faction, court, location, secret, and plot where relevant.
6. **Check for duplicate or conflicting records.** A character may be discussed in several chapters; use one canonical entity ID and cross-reference it.
7. **Verify against the source.** Check names, affiliations, stat values, and relationships against the PDF.
8. **Add metadata.** Include source page range, document type, continuity, knowledge scope, and canon status.
9. **Test retrieval.** Ask the RAG system a question that should return the record and verify that the correct one is retrieved.
10. **Approve the record.** Treat unverified AI-extracted information as `proposed`, not established.

### Extraction quality rule

Do not ask the LLM to convert a whole chapter into a finished world file in one pass and accept the result unreviewed. Use smaller sections and entity-level records, then cross-check the output against the book.

---

## 12. Priority order: build a minimum viable world first

You do not need to finish all 126 pages of structured extraction before playing. Build the parts that make the world usable first.

### Milestone 1 — Playable foundation

- [ ] Choose the continuity baseline.
- [ ] Create the world overview and themes.
- [ ] Create the timeline of major setting events.
- [ ] Create the most useful districts and locations.
- [ ] Document mortal institutions that affect supernatural activity.
- [ ] Create the two court records and a political relationship map.
- [ ] Create records for the major Earthbound threats.

**Exit test:** The AI can explain where the player is, what is happening in the city, and which major forces have influence there.

### Milestone 2 — Playable cast

- [ ] Extract all major NPCs from Chapter Three.
- [ ] Extract supporting NPCs connected to the major conflicts.
- [ ] Extract useful minor and bit players.
- [ ] Preserve each original statblock separately.
- [ ] Record each major NPC's goals, current agenda, secrets, and relationships.
- [ ] Create the NPC relationship index.

**Exit test:** The AI can portray a named NPC consistently, explain their motives to the Storyteller, and avoid revealing information the NPC or player should not know.

### Milestone 3 — Working politics and independent agendas

- [ ] Extract court hierarchy and ministry roles.
- [ ] Extract succession, regency, retinue, and court procedure information.
- [ ] Extract faction ideologies and internal divisions.
- [ ] Extract renegades and their alternatives to court society.
- [ ] Give major NPCs and factions actionable agendas.
- [ ] Define when and how world agendas advance.

**Exit test:** Important NPCs and factions pursue goals even when the player is elsewhere, without requiring constant world simulation.

### Milestone 4 — Plot library

- [ ] Convert the five Chapter Two chronicle seeds into plot frameworks.
- [ ] Extract individual hooks from faction and House story ideas.
- [ ] Create investigation and mystery records with clues and hidden truths.
- [ ] Link hooks to NPCs, factions, locations, secrets, and agendas.
- [ ] Add multiple possible outcomes and consequences.

**Exit test:** The AI can generate several plausible hooks from the current world rather than producing unrelated generic quests.

### Milestone 5 — Campaign generator

- [ ] Implement open-world campaign initialization.
- [ ] Implement classic campaign initialization.
- [ ] Allow a classic campaign to select a sourcebook seed or generate an original central conflict.
- [ ] Create a campaign overlay separate from the world database.
- [ ] Save campaign events, NPC changes, secrets discovered, and plot states.

**Exit test:** Both modes can use the same world files without contaminating one another's continuity.

---

## 13. Testing the usable world

Test retrieval, consistency, world activity, and campaign generation separately.

### 13.1 Setting retrieval tests

- Ask the Storyteller to describe a district and identify its supernatural significance.
- Ask which named locations are associated with a specific NPC or faction.
- Ask what events led to the current state of the city.
- Ask which details are sourcebook facts and which are open questions.

### 13.2 NPC tests

- Ask what a major NPC wants right now.
- Ask what that NPC knows about a secret.
- Ask what the NPC believes but may be wrong about.
- Introduce a player action that threatens the NPC's goal and check whether the response is consistent with personality and resources.
- Ask the Storyteller to update an NPC's state without overwriting the base profile.

### 13.3 Political tests

- Ask how a court would respond to a public supernatural incident.
- Ask which ministries would likely become involved and why.
- Ask how a leadership dispute could develop.
- Ask how a faction might exploit an existing rivalry.

The answer should be grounded in the court's documented procedures and the involved NPCs' agendas.

### 13.4 Open-world tests

Start the player in a location without an assigned central plot. Let the Storyteller introduce a small situation. Then ignore it, pursue something unrelated, or interfere unexpectedly.

Check that:

- The hook remains optional.
- Relevant NPCs continue their agendas plausibly.
- Consequences emerge when time or triggers justify them.
- The world does not invent an urgent crisis every turn.
- The Storyteller does not railroad the player.

### 13.5 Classic campaign tests

Ask the Storyteller to create a classic chronicle using one of the chronicle seeds or a selection of world conflicts.

Check that:

- The central plot arises from documented world elements.
- The antagonist has understandable objectives and methods.
- Supporting arcs are connected but not identical.
- Clues can be found through different approaches.
- There are multiple possible outcomes.
- The metaplot can change when the player intervenes.
- The Storyteller does not reveal its hidden plot notes in narration.

---

## 14. Definition of done

The Los Angeles world is ready for regular play when:

- [ ] A concise world overview explains the setting, tone, and current state.
- [ ] The major historical events and unresolved setting questions are recorded.
- [ ] The significant districts and locations are usable in scenes.
- [ ] The important courts, factions, Houses, and renegade groups are documented.
- [ ] Every major NPC has a current goal, agenda, relationships, and knowledge boundaries.
- [ ] The major supernatural threats have plans and consequences if ignored.
- [ ] The main court offices and procedures can be referenced consistently.
- [ ] The five chronicle seeds are available as adaptable plot frameworks.
- [ ] Hooks connect to existing people, places, secrets, and agendas.
- [ ] The AI can create original material without silently overwriting established facts.
- [ ] Open-world and classic campaigns can use the same base world.
- [ ] Campaign-specific developments are stored separately from reusable world data.
- [ ] Retrieval tests return the right entities and source material.
- [ ] The player can ignore, derail, or resolve plots without breaking the world model.

---

## 15. Recommended build order

For the most efficient route, follow this order:

1. **World configuration and overview** — decide the continuity and define the city's identity.
2. **Timeline and districts** — make the setting understandable and explorable.
3. **Courts, factions, and Earthbound** — establish the major conflicts and sources of pressure.
4. **Major NPCs** — extract the people who drive those conflicts.
5. **Relationships and agendas** — connect the people and give them ongoing goals.
6. **Court procedures and renegades** — make the supernatural society feel operational rather than decorative.
7. **Plot frameworks and hooks** — turn the world's existing tensions into playable opportunities.
8. **Campaign modes and memory overlays** — make the same world support multiple playthroughs.
9. **Testing and refinement** — test whether the Storyteller can run the world without forcing a plot.

**Do not begin by extracting every minor NPC or every descriptive paragraph.** First make the city, its power structures, major threats, and key NPC agendas coherent. Expand the supporting cast and minor details as play reveals what you need.

---

## Final design principle

The world should not wait for the player to create all of its activity. The Storyteller should understand what important people and factions want, what they are doing to achieve it, and what might happen if nobody interferes.

At the same time, the world should not force the player into those events. Hooks are invitations. Plots are conflicts that exist independently of the player. A metaplot is a developing pressure system, not a predetermined story.

Build *City of Angels* as a reusable world of established facts, active agendas, unresolved questions, and linked story opportunities. Then let each campaign determine which parts of that world become important.

---

## Source note

This plan is based primarily on the uploaded *City of Angels (Revised).pdf*. The chapter map and extraction recommendations follow the book's own organization: Chapter One covers the city and its aftermath; Chapter Two covers courts, factions, Earthbound, Lucifer, Houses, and chronicle seeds; Chapter Three supplies major and secondary character profiles; Chapter Four explains the infernal court; and Chapter Five covers renegades. The plan paraphrases the book's structure and intended use rather than reproducing its descriptive text.
