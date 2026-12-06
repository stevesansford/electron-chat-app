---
status: accepted
labels:
  - triage:ready-for-agent
  - area:core
  - status:blocker
---

# Conversation Persistence & Settings Infrastructure

## Context

The Electron Chat App has implemented core components (ContextManager, LLM client, basic chat UI) but lacks critical infrastructure for V1 release:

1. **No Conversation Persistence**: Users cannot save or load conversations to disk
2. **Hardcoded Settings**: API URL and model configuration are hardcoded in multiple places instead of being configurable via UI
3. **Incomplete IPC Handlers**: Main process has duplicate code, no settings management
4. **No Token Usage Display**: Users cannot see their context window consumption

These gaps prevent V1 release despite having functional core components.

## Decision

Build a minimal, cohesive infrastructure layer that:

### 1. Conversation Manager Module

**Responsibility**: Manage saving/loading conversations to disk

**Interface**:

```javascript
const cm = createConversationManager();

// Save current conversation history to file
cm.save(messages, systemPrompt) → {
  filename: "chat_20241205_183000.json",
  path: "/path/to/conversations/chat_20241205_183000.json"
}

// Load a conversation from file
cm.load(filepath) → {
  messages: [...],
  createdAt: "2024-12-05T18:30:00Z",
  lastModified: "2024-12-05T19:15:00Z"
} | null

// List saved conversations for sidebar UI
cm.list(directoryPath) → Array<{filename, fullPath, modifiedAt}>
```

**Implementation Details**:

- Store in JSON format with metadata header (savedAt, messageCount)
- Filenames: `chat_YYYYMMDD_HHMMSS.json` (e.g., `chat_20241205_183000.json`)
- Persist to app data path or dedicated `conversations/` directory
- Handle file not found, permission errors gracefully

### 2. Settings Manager Module

**Responsibility**: Central configuration store for all app settings

**Interface**:

```javascript
const sm = new SettingsManager();

// Get current settings (with defaults for missing values)
sm.getSettings() → {
  apiUrl: "http://localhost:1234/v1/chat/completions",
  modelName: "", // empty means auto-select first available
  temperature: 0.7,
  maxTokens: 512
}

// Save settings (persisted to localStorage + memory)
sm.save({ apiUrl, modelName, temperature, maxTokens }) → boolean

// Get defaults for initial load
sm.getDefaults() → Object
```

**Implementation Details**:

- Sync with browser localStorage for survival across app restarts
- Main process IPC also persists SettingsManager singleton
- On startup, load from localStorage and initialize singleton

### 3. Settings UI Component

**Responsibility**: UI form for configuring all settings

**Fields**:

- API URL (text input, defaults to localhost:1234)
- Model name (dropdown from available models or manual entry)
- Temperature slider (0.0-1.0, default 0.7)
- Max tokens slider/number (default 512)

**Behavior**:

- Saves settings to localStorage and SettingsManager
- Shows success/error feedback on save
- Clears form after successful save

### 4. Conversation List Component

**Responsibility**: Sidebar panel showing saved conversations

**Features**:

- "Save Current" button to persist active conversation
- List of previous conversations with file names
- Click-to-load for restoring conversations
- Delete/archive actions for each file

### 5. IPC Handler Consolidation

**Current Problem**: Duplicate code in `src/main/index.js`, incomplete handlers

**Solution**: Create `/src/main/handlers.js` with all IPC registrations:

```javascript
ipcMain.handle("get-settings", () => sm.getSettings());
ipcMain.handle("save-settings", (_, settings) => sm.save(settings));
ipcMain.handle("get-available-models", async () => await llmClient.getModels());
ipcMain.handle("save-conversation", (_, data) => cm.save(data.messages, data.systemPrompt));
ipcMain.handle("load-conversation", async (_, filepath) => {
  const loaded = cm.load(filepath);
  return loaded || null; // Clear current state on success
});
```

**Remove**: Duplicate API call code from `src/main/index.js`, delegate to LLM client via IPC

### 6. Token Usage Display

**Responsibility**: Show context window consumption in UI

**Implementation**:

- Add progress bar or percentage badge at top of chat container
- Update automatically after each message (or on demand)
- Show manual compact button when above 80% threshold

**Interface**:

```javascript
contextManager.getState() → {
  usedTokens: number,
  remainingTokens: number,
  usagePct: number,
  messageCount: number
}
```

## Testing Strategy

### Happy Path Tests

1. **Save conversation**:
   - User writes messages → clicks "Save" → file created in conversations folder
2. **Load conversation**:
   - User clicks saved file → current chat clears → loaded messages appear
3. **Settings persistence**:
   - User changes API URL → saves → localStorage updated → reload shows new value

### Failure Mode Tests

1. **File not found**: Loading non-existent file returns null gracefully
2. **Permission error**: Cannot write to conversations folder → show user-friendly message
3. **Model list timeout**: `getModels()` fails → show "Loading models..." then error message

### Test Modules

- **ConversationManager**: unit tests for save/load cycles
- **SettingsManager**: unit tests for get/set defaults and persistence
- **IPC handlers**: integration tests verifying correct return shapes
- **UI components**: E2E tests via Playwright (Phase 2 if needed)

## Implementation Priority

**Phase 1 - Critical (V1 Release)**:

- [x] ConversationManager module
- [x] SettingsManager module
- [x] IPC handler consolidation in `/src/main/handlers.js`
- [x] Token usage display component
- [ ] Settings UI component
- [ ] Conversation list sidebar component

**Phase 2 - Polish**:

- Theme toggle
- Keyboard shortcuts
- Better error recovery

## Out of Scope

- Streaming responses (V2)
- Multi-session conversations (V2)
- Message-level token counts (aggregate display only)
- File encryption (not needed for V1)
- Export to PDF/TXT formats

## References

### Related Documents

- [/wayfinder.md](../../../wayfinder.md): "Resolved Gaps" section
- [/v1-feature-scope.md](../../../v1-feature-scope.md): Feature prioritization
- `/to-spec.md`: Full technical specification

### Architecture Decisions (ADRs)

- `docs/adr/0001-context-management-strategy.md`: Context window management
- `docs/adr/0002-llm-integration-pattern.md`: LLM client design

### Glossary

- **Conversation File**: JSON file containing conversation history plus metadata
- **SettingsManager**: Singleton managing app configuration, synced with localStorage
- **Token Usage Display**: UI indicator showing current context window consumption percentage

## See Also

- [`/to-spec.md`](../../../to-spec.md): Full technical specification
- [`src/context-manager.js`](../../../src/context-manager.js): Existing context management
- [`src/llm-client.js`](../../../src/llm-client.js): Existing LLM client

---

**Author**: Wayfinder workflow  
**Date**: 2024-12-05  
**Status**: Accepted, ready for implementation
