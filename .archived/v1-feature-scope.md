# V1 Feature Scope

**Goal**: Ship a working, minimal local AI chat assistant that runs offline and connects to a local LLM instance.

---

## Core Features (MUST HAVE for V1)

### 1. Chat Interface

- [x] Clean chat UI with user/assistant message bubbles
- [x] Message input field with send button
- [x] Enter key to send messages
- [x] Shift+Enter for new line in input
- [x] Markdown rendering for assistant responses
- [ ] Plain text (no markdown) for user messages
- [ ] Auto-scroll to latest message on receive
- [ ] Loading indicator ("Thinking...") while awaiting response

### 2. Conversation Management

- [x] Single conversation context (for now)
- [ ] Save conversation to disk (.json or .txt file)
- [ ] Load previously saved conversations
- [ ] List of saved conversations in sidebar
- [ ] Switch between saved conversations
- [ ] Delete/archive a conversation

### 3. LLM Integration

- [x] Connect to local LLM via HTTP (LM Studio at localhost:1234)
- [ ] Configurable API URL in settings
- [ ] Model selection dropdown (fetch available models)
- [ ] Temperature slider (default 0.7)
- [ ] Max tokens control (default 512)
- [x] Context window management (65K token limit)
- [ ] Token usage indicator in UI
- [x] Auto-compaction at 80% threshold

### 4. Settings / Configuration

- [x] API endpoint URL setting
- [ ] Model name setting
- [ ] Temperature control
- [ ] Max tokens control
- [ ] Context window size (or auto)
- [ ] System prompt editor
- [ ] Theme/dark mode toggle

### 5. Error Handling

- [x] Basic error display in chat
- [ ] User-friendly error messages (not raw stack traces)
- [ ] Connection timeout handling
- [ ] Model not found / model loading status
- [ ] Network connectivity check

### 6. Window & App Lifecycle

- [ ] Close window on app quit (macOS convention)
- [x] Create window on app activation
- [ ] Handle devtools toggle based on NODE_ENV

---

## Out of Scope for V1 (V2+)

### Chat Enhancements

- Multi-turn conversation summaries before compaction
- System prompt suggestions/templates
- Conversation categorization/tags
- Search within chat history
- Message pinning or favorites

### Advanced Features

- Streaming responses (word-by-word)
- Function calling / tool use
- Knowledge base upload (PDFs, docs)
- Voice input/output
- Plugin system
- Multi-modal inputs (images, files)

### Platform Polish

- Native menus (File, Edit, View)
- Tray icon for background mode
- Keyboard shortcuts list in menu
- Installable via electron-builder
- Auto-updater

### Analytics & Feedback

- Usage statistics dashboard
- Crash reporting
- Feature request form
- Performance telemetry

---

## V1 Infrastructure Implementation

**Specification**: See [/to-spec.md](./to-spec.md) for detailed technical spec.

This ticket covers the critical infrastructure missing from v1:

1. ✅ Conversation persistence (save/load to disk)
2. ✅ Settings UI with configurable API URL, model selection, temperature, max tokens
3. ✅ Token usage display in chat interface
4. ✅ Centralized IPC handlers with graceful error handling

**Implementation Priority**: Must-have for V1 release.

### Implementation Notes

| Feature                     | Module Path                                    | Status                  |
| --------------------------- | ---------------------------------------------- | ----------------------- |
| Conversation Manager        | `src/conversation-manager.js`                  | ❌ Needs implementation |
| Settings Manager            | `src/settings-manager.js`                      | ❌ Needs implementation |
| Settings UI Component       | `src/renderer/components/Settings.jsx`         | ❌ Needs implementation |
| Conversation List Component | `src/renderer/components/ConversationList.jsx` | ❌ Needs implementation |
| IPC Handlers (consolidated) | `src/main/handlers.js`                         | ❌ Needs implementation |
| Token Usage Display         | Inline in App.jsx or new component             | ❌ Needs implementation |

**See Also**: [.github/ISSUES/2403-Conversation-Persistence-Settings.md](./.github/ISSUES/2403-Conversation-Persistence-Settings.md) for detailed ticket.

---

## Technical Constraints & Decisions

### Architecture

- **Electron**: Desktop app framework
- **Vite**: Build tool + dev server
- **React 18**: UI components
- **TypeScript**: Optional (can be dropped for V1 speed)

### LLM Integration

- **Protocol**: HTTP REST API (not gRPC)
- **Streaming**: No (batch mode only)
- **Error handling**: Best-effort, retry on simple failures
- **Context management**: Rolling window with token awareness

### Platform

- **Target OS**: macOS (primary), Windows/Linux later
- **Node version**: 18+
- **Local-only**: No cloud dependencies

---

## Implementation Priority

### Phase 1: Core MVP

1. ✅ Electron scaffold + IPC
2. ✅ Chat UI with send/receive
3. ✅ Markdown rendering
4. ❌ Save/load conversations to disk
5. ❌ Settings UI

### Phase 2: Polish & Reliability

6. ❌ Multiple chat sessions
7. ❌ Better error handling
8. ❌ Token usage display
9. ❌ Window management fixes

### Phase 3: Nice-to-Have

10. ❌ System prompt editor
11. ❌ Model selector dropdown
12. ❌ Theme toggle
13. ❌ Keyboard shortcuts

---

## Success Criteria for V1

A v1 release is ready when:

- [ ] User can install and run the app locally
- [ ] User can connect to LM Studio (or similar) via settings
- [ ] User can have a multi-turn conversation
- [ ] Conversation persists after restart (saved to disk)
- [ ] App doesn't crash on simple errors (shows friendly messages)
- [ ] Build succeeds with `npm run build`

---

## Open Questions (Decide Before V1)

1. **Chat persistence format**: JSON (flexible) vs TXT (simple)?
2. **Single vs multiple conversations**: Start simple, add later?
3. **TypeScript or plain JS**: Type safety vs speed of implementation?
4. **System prompt**: Fixed default or editable by user?
5. **Theme**: Light/dark mode from start or just light for V1?

---

## Notes

This scope follows the Wayfinder approach: small steps, one decision at a time, respecting the 9B model's 65K token context window.

**Current Status**: Core chat interface implemented. Missing persistence and settings UI before v1 release.
