# 09: Implement IPC Handler: save-conversation

**What to build:**

IPC handler that calls ConversationManager.save() to persist the current conversation history to a JSON file. Returns the saved file path and metadata for confirmation to the user.

**Blocked by:** 02: Create ConversationManager module

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: IPC handler registered in main process
- [ ] Acceptance criterion 2: Handler responds to `save-conversation` IPC channel
- [ ] Acceptance criterion 3: Calls ConversationManager.save() with current message history
- [ ] Acceptance criterion 4: Returns saved file path and metadata to renderer

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
