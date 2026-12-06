# 02: Create ConversationManager module

**What to build:**

A module for persisting conversations to disk as JSON files with metadata (timestamps, message counts). This enables users to save their current conversation and load previously saved conversations later.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Module created in `src/conversation-manager.js`
- [ ] Acceptance criterion 2: Provides `saveConversations(messages, systemPrompt?)` returning `{ filename, path, savedAt }`
- [ ] Acceptance criterion 3: Provides `loadConversation(filepath)` returning conversation data or null if not found
- [ ] Acceptance criterion 4: Provides `listConversations(directoryPath)` returning list of saved conversations with metadata

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
