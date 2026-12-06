# To-Spec: Electron Chat App - Core Infrastructure & V1 Release

## Problem Statement

The Electron Chat App project has implemented core components (ContextManager, LLM client, basic chat UI) but lacks a cohesive integration strategy for V1 release. Critical gaps remain:

1. **No Conversation Persistence**: Users cannot save or load conversations to disk
2. **Hardcoded Settings**: API URL and model configuration are hardcoded in multiple places (`src/main/index.js`, `src/renderer/App.jsx`, `src/config.js`) instead of being configurable via UI
3. **Missing IPC Registration**: The Electron main process has incomplete IPC handlers (duplicate code, no settings management)
4. **No Token Usage Display**: Users cannot see their context window consumption
5. **Inconsistent Error Handling**: Errors are thrown but not gracefully displayed to users

These gaps prevent V1 release despite having functional core components.

## Solution

Build a minimal, cohesive infrastructure layer that:

1. Implements conversation persistence (save/load to JSON files)
2. Creates a Settings UI component with configurable API URL, model selection, temperature, max tokens
3. Integrates ContextManager state display into the chat interface
4. Centralizes IPC handlers in the main process with proper error handling
5. Provides user-friendly error messages instead of raw exceptions

This follows the Wayfinder approach: small steps, one decision at a time, respecting the 9B model's context window constraints.

## Implementation Tickets (GitHub Issues)

All 28 implementation tickets have been created in GitHub Issues with blocking edge relationships:

- **Issue #2**: [01] Create SettingsManager module
- **Issue #3**: [01-test] Write unit tests for SettingsManager
- **Issue #4**: [02] Create ConversationManager module
- **Issue #5**: [02-test] Write unit tests for ConversationManager
- **Issue #6**: [03] Implement Settings UI Component
- **Issue #7**: [03-test] Add integration tests for Settings UI
- **Issue #8**: [04] Implement Conversation List Sidebar Component
- **Issue #9**: [04-test] Add integration tests for Conversation List
- **Issue #10**: [05] Add Token Usage Display to Chat Interface
- **Issue #11**: [05-test] Add unit tests for Token Usage Display
- **Issue #12**: [06] Implement IPC Handler: get-settings
- **Issue #13**: [06-test] Add integration test for get-settings IPC
- **Issue #14**: [07] Implement IPC Handler: save-settings
- **Issue #15**: [07-test] Add integration test for save-settings IPC
- **Issue #16**: [08] Implement IPC Handler: get-available-models
- **Issue #17**: [08-test] Add integration test for get-available-models IPC
- **Issue #18**: [09] Implement IPC Handler: save-conversation
- **Issue #19**: [09-test] Add integration test for save-conversation IPC
- **Issue #20**: [10] Implement IPC Handler: load-conversation
- **Issue #21**: [10-test] Add integration test for load-conversation IPC
- **Issue #22**: [11] Consolidate duplicate API call code in main process
- **Issue #23**: [11-test] Add integration tests for consolidated IPC handlers
- **Issue #24**: [12] Wire up Settings UI in App Component
- **Issue #25**: [12-test] Add integration test for Settings UI wiring
- **Issue #26**: [13] Wire up Conversation List and Save Current in App Component
- **Issue #27**: [13-test] Add integration test for Conversation List wiring
- **Issue #28**: [14] Wire up Token Usage Display in App Component
- **Issue #29**: [14-test] Add integration test for Token Usage Display wiring

All tickets are available at: https://github.com/stevesansford/electron-chat-app/issues

## User Stories

1. As a user, I want to save my current conversation to a file, so that I can review it later or share it
2. As a user, I want to load a previously saved conversation, so that I can continue where I left off
3. As a user, I want to configure the API endpoint URL in settings, so that I can connect to different local LLM instances
4. As a user, I want to select which model to use from available models, so that I can optimize for different tasks
5. As a user, I want to adjust temperature and max tokens sliders in settings, so that I can control response creativity and length
6. As a user, I want to see my current token usage percentage, so that I know when context management is active
7. As a user, I want friendly error messages when the LLM is unavailable, so that I understand what went wrong without seeing technical errors
8. As a user, I want a clear "Settings" button in the UI, so that I can access all configuration options easily
9. As a developer, I want centralized IPC handlers in main process code, so that Electron communication patterns are consistent and testable
10. As a developer, I want conversation history saved with timestamps and metadata, so that each conversation is self-contained and portable

## Implementation Decisions

### Modules to Build/Modify

**New Module: Conversation Manager (`src/conversation-manager.js`)**

- Manages saving/loading conversations to disk
- Creates unique conversation filenames with timestamp
- Stores messages array plus metadata (createdAt, lastModified)
- Persists in JSON format for easy parsing and editing

**New Module: Settings Manager (`src/settings-manager.js`)**

- Central configuration store for all app settings
- Provides default values + user overrides
- Exposes read/write interface for IPC handlers

**New Component: Settings Panel (`src/renderer/components/Settings.jsx`)**

- UI form with fields for:
  - API URL (text input, defaults to localhost:1234)
  - Model name (dropdown from available models or manual entry)
  - Temperature slider (0.0-1.0, default 0.7)
  - Max tokens slider/number (default 512)
- Saves settings to localStorage and updates SettingsManager

**New Component: Conversation List (`src/renderer/components/ConversationList.jsx`)**

- Sidebar panel showing saved conversations
- "Save Current" button to persist active conversation
- List of previous conversations with file names
- Click-to-load for restoring conversations
- Delete/archive actions for each file

**Modified: IPC Handlers in `src/main/index.js`**

- Register handler for `get-settings` → returns current settings object
- Register handler for `save-settings` → persists to SettingsManager + localStorage
- Register handler for `get-available-models` → fetches and caches models from LLM server
- Register handler for `save-conversation` → calls ConversationManager.save()
- Register handler for `load-conversation` → loads conversation, clears current chat, populates with loaded data
- Remove duplicate API call code, delegate to LLM client via IPC

**Modified: Context Manager Integration**

- Add token usage display component in main content area (top of chat container)
- Show progress bar or percentage badge (e.g., "Token Usage: 41%")
- Add manual compact button when above threshold

### Interfaces

**SettingsManager Interface**

```javascript
// Read current settings (with defaults for missing values)
getSettings() → {
  apiUrl: string,
  modelName: string,
  temperature: number,
  maxTokens: number
}

// Save settings
save(settings: Object) → boolean (success/failure)

// Get default settings (for initial load)
getDefaults() → Object
```

**ConversationManager Interface**

```javascript
// Save current conversation history to file
saveConversations(
  messages: Array<{role, content, timestamp}>,
  systemPrompt?: string
) → {
  filename: string,
  path: string,
  savedAt: ISO_TIMESTAMP
}

// Load a conversation from file
loadConversation(filepath: string) → {
  messages: Array<{role, content, timestamp}>,
  createdAt: ISO_TIMESTAMP,
  lastModified: ISO_TIMESTAMP,
  systemPrompt?: string
} | null // null if file doesn't exist or error

// List saved conversations (for sidebar UI)
listConversations(directoryPath: string) → Array<{
  filename: string,
  fullPath: string,
  modifiedAt: string,
  messageCount: number
}>
```

**IPC Handler Signatures**

- `get-settings` → SettingsManager.getSettings()
- `save-settings` → SettingsManager.save(settings)
- `get-available-models` → llmClient.getModels() + cache
- `save-conversation` → ConversationManager.save(messages, systemPrompt)
- `load-conversation` → ConversationManager.load(filepath), then clear current state

### Architectural Decisions

**1. Settings Persistence Strategy: localStorage + Memory Sync**

- Settings are persisted to browser localStorage for survival across app restarts
- Main process IPC also persists to SettingsManager singleton (in-memory for Electron main)
- On app startup, main process loads settings from localStorage and initializes SettingsManager
- This provides both quick access (memory) and persistence (disk)

**2. Conversation Files: JSON with Metadata Header**

```json
{
  "meta": {
    "savedAt": "2024-12-05T18:30:00Z",
    "messageCount": 47,
    "tokenUsageAtSave": 28934
  },
  "messages": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

**3. Conversation Filenames: Timestamped + Optional Title**

- Format: `chat_YYYYMMDD_HHMMSS.json` (e.g., `chat_20241205_183000.json`)
- Optional suffix for user-friendly titles: `chat_20241205_183000 - Code Review Discussion.json`
- Stored in a dedicated conversations directory (e.g., `conversations/` or app data path)

**4. Error Handling Pattern: Graceful Degradation**

```javascript
try {
  // Risky operation
} catch (error) {
  const userMessage = `⚠️ ${error.message.replace(/^[^:]*:/, "")}`; // Strip technical prefix
  return userMessage;
}
```

### Schema Changes

**New: Settings Type Shape**

```typescript
interface AppSettings {
  apiUrl: string; // e.g., "http://localhost:1234/v1/chat/completions"
  modelName: string; // e.g., "llama-9b" or empty for auto-select
  temperature: number; // 0.0 - 1.0, default 0.7
  maxTokens: number; // e.g., 512, default
}
```

**New: Conversation File Type Shape**

```typescript
interface SavedConversation {
  meta: {
    savedAt: string; // ISO timestamp
    messageCount: number;
    tokenUsageAtSave?: number; // Optional if not tracked
  };
  messages: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
}
```

## Testing Decisions

### What Makes a Good Test

- **Test external behavior, not implementation details**: Verify that saving loads the correct data, don't test localStorage internals
- **Test happy path and one failure mode per module**: E.g., successful save + file not found error
- **Use actual integration points**: Test through IPC handlers, not directly calling ConversationManager
- **Keep tests in sync with implementation**: If architecture changes, update or remove corresponding tests

### Which Modules Will Be Tested

1. **SettingsManager** - unit tests for get/set defaults and persistence
2. **ConversationManager** - integration tests for save/load cycles
3. **IPC Handlers** - verify each handler returns correct shape and handles errors gracefully
4. **UI Components (Settings, ConversationList)** - E2E tests for:
   - Settings form saves to localStorage
   - Clicking "Save Current" creates file
   - Clicking file in sidebar loads it

### Prior Art for Tests

- Follow existing pattern in `src/context-manager.js` and `src/llm-client.js` (no dedicated test folders yet)
- Create new folder: `src/tests/` with subfolders:
  - `unit/` - pure module tests
  - `integration/` - IPC + file I/O tests
  - `e2e/` - Vite dev server tests via Playwright (can be deferred to Phase 2)

## Out of Scope

The following features are explicitly out of scope for this spec:

- **Streaming responses**: Defer to V2
- **Multi-session conversations**: Single conversation context only for V1
- **Theme switching / dark mode**: Add later once core is stable
- **Keyboard shortcuts**: Implement in Phase 3 after MVP release
- **Automatic compaction UI indicators**: Manual button only for now
- **Message-level token counts**: Aggregate display only (top of chat)
- **Conversation tags/categorization**: Not needed for V1
- **File encryption / privacy features**: Local-only, no encryption needed yet
- **Export to other formats (PDF, TXT)**: JSON is sufficient for V1

## Further Notes

### File Locations Summary

| Module                      | Path                                                       |
| --------------------------- | ---------------------------------------------------------- |
| ConversationManager         | `src/conversation-manager.js`                              |
| SettingsManager             | `src/settings-manager.js`                                  |
| Settings Component          | `src/renderer/components/Settings.jsx`                     |
| ConversationList Component  | `src/renderer/components/ConversationList.jsx`             |
| IPC Handlers (consolidated) | `src/main/handlers.js` (new file, replace inline handlers) |
| Token Usage Display         | Inline in App.jsx or new component                         |

### Migration Notes for Existing Code

1. **Remove duplicate config**: Migrate hardcoded values from `src/main/index.js` and `src/renderer/App.jsx` to SettingsManager
2. **Update imports**: Wherever `API_CONFIG` is used, switch to SettingsManager.getSettings()
3. **Preserve SYSTEM_PROMPT**: Keep the default system prompt in config but make it editable later (Phase 2)

### Success Criteria for V1 Release

A v1 release is ready when all of the following are true:

- [x] ContextManager and LLMClient implemented (done)
- [x] Chat UI renders messages with markdown (done)
- [ ] Settings UI allows configuring API URL, model, temperature, max tokens (#6, #24)
- [ ] Conversations can be saved to disk and loaded later (#4, #8, #9, #10, #26)
- [ ] Token usage percentage displayed in UI (#10, #28)
- [ ] User-friendly error messages for all failure modes
- [ ] Build succeeds with `npm run build`
- [ ] App launches and connects to LM Studio successfully

### Glossary Updates (for this spec)

- **Conversation File**: JSON file containing conversation history plus metadata
- **SettingsManager**: Singleton managing app configuration, synced with localStorage
- **IPC Handler**: Electron IPC registration in main process for renderer communication
- **Token Usage Display**: UI indicator showing current context window consumption percentage

### Related Documents

- `/wayfinder.md` - Original wayfinding workspace (archived)
- `/v1-feature-scope.md` - Feature prioritization
- `docs/adr/0001-context-management-strategy.md` - Context management approach
- `docs/adr/0002-llm-integration-pattern.md` - LLM client design
- `src/config.js` - Configuration defaults
