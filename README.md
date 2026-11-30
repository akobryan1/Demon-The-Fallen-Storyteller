# Demon: The Fallen Storyteller

## Run locally

1. Install Node.js 20 or newer.
2. Clone this repository and enter its directory: `git clone https://github.com/akobryan1/Demon-The-Fallen-Storyteller.git` then `cd Demon-The-Fallen-Storyteller`.
3. Install dependencies with `npm ci`.
4. Add locally prepared knowledge notes as described below. The repository intentionally does not include the sourcebook-derived knowledge base.
5. Optionally run `npm run index-knowledge` before play to download the local embedding model and build the semantic cache. Otherwise the first retrieval starts this work in the background and continues with BM25/local concept routes until it is ready.
6. Run `npm start` and open the exact loopback URL printed by the server (by default `http://127.0.0.1:3000`).
7. Open **LLM** in the header, select a connection type, enter your API key, load models, and choose a model.

The local server binds to `127.0.0.1`, serves only the app's allowlisted frontend files, and does not expose the PDFs, knowledge base, or D&D reference folder. Local semantic retrieval uses Transformers.js and an ONNX MiniLM model; the model is downloaded once (about 55 MB) to the per-user cache. Source text and query embeddings stay on-device. Set `STORYTELLER_DISABLE_LOCAL_EMBEDDINGS=1` to use BM25 and deterministic routes only.

## Knowledge base (not included)

The `knowledge/` folder is intentionally empty in this public repository. The application needs relevant *Demon: The Fallen* information in Markdown files there for source-grounded retrieval, but it does not extract or provide the books. Prepare and add only notes/material you are legally permitted to use; do not upload the full sourcebook-derived corpus, PDFs, or other non-distributable material. The full knowledge base cannot be uploaded here because its source materials are non-distributable. See `knowledge/.gitkeep` for the expected folder location. The repository license does not grant rights to third-party source material.

The retrieval index is built locally from Markdown files in `knowledge/`. For best results, use concise notes with source/page citations and YAML front matter (`content_type`, `edition`, `source`, `book_pages`, `verified_pdf_pages`, `topics`, and `ocr_review`). The tests that validate knowledge links and retrieval need an authorized local knowledge corpus to be present.

## Environment variables

`.env.example` contains placeholders only, never working credentials. Do not commit real API keys or private `.env` files. The app does not automatically load `.env`; the simplest option is to enter a key in the **LLM** settings panel. If you prefer environment variables, set them in the shell before running `npm start`, or use Node.js 20.6+ with `node --env-file=.env server.js` after creating your own local `.env` file. Replace `API_KEY_HERE` with your own key locally and keep that file private.

## Provider support

- **OpenRouter**: loads the OpenRouter model catalog and defaults to its `data_collection: deny` routing preference.
- **Azure AI Foundry**: enter the Azure resource name, API key value, and exact deployment name in the UI. The preset derives `https://<resource>.services.ai.azure.com/openai/v1` (or the Azure OpenAI resource domain), uses the `api-key` header, and lets you override the endpoint. The GPT-6 Luna and GPT-5.6 Sol dropdown entries are suggested deployment names only; if your Azure deployment has a different name, enter that exact name in the custom model field. For deployment-based APIs, the advanced chat path accepts `{model}` and an `api-version` query parameter.
- **OpenAI-compatible API**: enter a provider base URL (for example, `https://api.example.com/v1`), API key, and model ID. Advanced settings allow a custom chat-completions path (including deployment placeholders and query parameters), model-list path, API-key header, and key prefix. This also accommodates deployment-style endpoints when they implement OpenAI Chat Completions and JSON Schema output.
- Providers with native-only request/response protocols still need dedicated adapters. No single API client can guarantee compatibility with every provider.
- Model IDs are selected from the provider catalog when available, or entered manually. Structured JSON output support is required for Storyteller responses.

## API-key handling

- Provider, endpoint, model, and resource settings are saved in a per-user settings file outside the project folder. On Windows this is under `%LOCALAPPDATA%\DemonTheFallenStoryteller`; set `STORYTELLER_CONFIG_DIR` to use another local directory.
- Saved provider configuration takes precedence over provider-related environment defaults at startup. A remembered UI key takes precedence over `VTM_CHATBOT` / `OPENROUTER_API_KEY`; environment keys remain the fallback when no UI key is saved.
- API keys entered in the LLM settings dialog are sent only to the loopback backend. Check **Remember API key on this device** to save the key in that local settings file; otherwise it remains in backend memory and is cleared when the server stops. The key is never returned to browser code or saved to browser storage.
- The local settings file contains a remembered API key in plaintext. It is kept in the current user's profile (with restrictive file permissions where supported), but the app does not encrypt it. Do not enable remembering the key on a shared/untrusted account or device. Use **Clear key** to remove it from memory and the settings file.
- Alternatively, set `VTM_CHATBOT` or `OPENROUTER_API_KEY` in the server process environment before starting it. The UI reports that an environment key is active without revealing its value. Use `STORYTELLER_PROVIDER=openai-compatible` and `STORYTELLER_BASE_URL` to select a compatible endpoint at startup.
- OpenRouter requests default to `provider.data_collection: "deny"` and require provider support for supplied parameters; a model can fail if no provider route meets those constraints. Custom providers follow their own data policies.
- `VTM_CHATBOT` and `OPENROUTER_API_KEY` are environment-variable names, not API keys; set their values to your own credentials locally.
- The server never logs API keys, request bodies, or conversation text. Campaign/session records remain in browser storage in this frontend version.

## Frontend preview

Append `?ui-preview=1` to the app URL to show sample roll, clarification, error, processing, update-review, and source-inspection states. Preview content and citations are examples, not game rulings or retrieved sources.

## Roll workflow

- Player-character roll requests are saved to the active session in browser storage with their request ID, scene snapshot, state version, and any available source references. The player rolls and reports the result; the app never rolls for the player.
- NPC roll requests are rolled automatically by the local backend with cryptographic d10 randomness. The actual dice, successes, failures, or botches are sent privately to the Storyteller; NPC roll mechanics are not shown in the player-facing transcript.
- Initiative uses the combat rule, not a success test: player rolls are one d10 plus Dexterity + Wits; the backend rolls one d10 and adds the NPC's initiative rating. Initiative has no difficulty or successes.
- Player-reported results are tied to the active roll ID and reused unchanged on retries. Only one player roll can be pending; NPC rolls resolve before the response is returned. The backend rejects stale player roll IDs, mismatched results, invalid difficulties, and turns submitted in the wrong state.
- A pending manual roll can be explicitly cancelled before a result is submitted. Recoverable Storyteller errors leave the composer available when no player roll is pending.
- If a submitted result cannot be interpreted after an API/model error, retry the same interpretation or explicitly abandon it; abandoning preserves the reported result in the transcript but applies no outcome.
- Run `npm test` to exercise the backend response and turn-state contracts.

## Combat mode

- Combat mode starts and ends through validated structured Storyteller updates when turn-by-turn hostilities begin or stop. Ambushes are resolved as their own opening procedure before ordinary initiative.
- The **Combat** toolbar opens a private tracker for encounter round, NPC initiative, Traits, Health, Faith, Willpower, ammunition, conditions, and positions. NPC combat mechanics and numerical NPC rolls are omitted from the conversation; visible actions and consequences remain narrated normally.
- Combat state is stored with the session and campaign-persistent NPC resource snapshots are kept in their private overlays. Ending combat does not restore resources. A dice pool is derived from Traits and modifiers; it is not a spendable resource.
- Retrieved *Demon: The Fallen* rules govern combat mechanics; `knowledge/app_procedures/combat_mode.md` defines only this application's combat-mode lifecycle. Combat proposals are range/state validated, while the Storyteller interprets the retrieved rules.

## NPC profiles and campaign overlays

- Source-book NPC profiles are retrieved as immutable knowledge-base references. Campaign-specific NPC changes are stored separately in a per-campaign overlay.
- The Storyteller can propose new NPCs and typed developments. The player reviews public/consequential changes before they affect the overlay; NPC-only knowledge is kept in a separate field and is not displayed in narration or the NPC viewer.
- Accepted NPC updates are recorded in history. The **NPCs** dialog shows campaign overlays, player-discovered facts, and the accepted update log; the latest update for an NPC can be rolled back without editing its source profile.

## Campaign memory

- The **Campaign Bible** stores a durable chronicle summary, established facts, persistent threads, and world notes; accepted facts retain references to the event that established them.
- The Campaign Bible also has an editable **Active Story / arc** recap. Each session keeps a concise chapter recap and current-scene recap; the Storyteller updates those quietly as play develops. Manually editing the chapter recap protects it from automatic changes until automatic updates are re-enabled.
- Use **Archive current scene** at a scene break to save its recap and state as a separate local memory record. Archived scenes and older Bible facts/threads are searched locally by keyword relevance, and at most three short, relevant records are sent with a turn. Scene records remain in the local campaign and backup but are not all loaded into the prompt. Scene archiving is explicit so the app does not guess scene boundaries.
- Routine actions stay in the transcript/event log without memory review. Durable new chronicle facts and persistent threads are grouped into one review proposal; scene/chapter recaps do not create review prompts. A campaign-level event log records player actions, roll submissions/results, session and memory changes, update decisions, and rollbacks without editing earlier log entries.
- Campaigns, overlays, transcripts, combat trackers, Bible, and event log are persisted together in this browser's local storage. **Download campaign backup** exports a JSON backup; **Import backup as a new campaign** restores a separate copy and remaps session/character links. Backups include private NPC knowledge, combat resources, and NPC roll records, so store them securely. Provider keys and settings are not included.
- Character sheets are also stored in browser storage and can be exported/imported as standalone JSON or included in a campaign backup. Only the approved Fallen/Host narrative fields and current Merit/Flaw names are sent with a turn; sheet mechanics, Merit/Flaw types and costs, and other private fields remain in the browser. Anything explicitly included in chat is still part of the conversation context.

## Current integration boundary

The frontend posts turns to the local `POST /api/turn` route. OpenRouter model IDs can be loaded from the authenticated model catalog or entered manually. The selected model must support structured JSON output. The backend validates the response shape and the single-pending-roll contract before returning it to the UI.

The backend retrieves heading-aware Markdown chunks locally with BM25 plus ONNX sentence embeddings from `all-MiniLM-L6-v2`. It merges and reranks focused-action, conversation-context, and semantic candidates, with typo-tolerant matching for one-character errors in indexed terms. On first use, the model is downloaded to the local per-user cache; chunk/query embedding and ranking stay on-device, and the knowledge base is never sent to an embedding service. A small curated concept layer supplements embeddings for game-specific terms. Topic routes can bundle related rule sections (for example, firearm procedure, weapon chart, and called-shot modifiers). Only selected passages are sent with the turn to the configured chat provider. The source inspector shows retrieved file, section, page metadata, and excerpts; tests cover source recall and multi-turn follow-ups separately from answer accuracy.
