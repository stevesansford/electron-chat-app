# 10: Implement IPC Handler: load-conversation

**What to build:**

IPC handler that loads a conversation from a saved JSON file, clears the current chat state, and populates it with the loaded messages. Returns success/failure status and optionally error messages for display.

**Blocked by:** 02: Create ConversationManager module

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: IPC handler registered in main process
- [ ] Acceptance criterion 2: Handler responds to `load-conversation` IPC channel
- [ ] Acceptance criterion 3: Loads conversation data from file using ConversationManager
- [ ] Acceptance criterion 4: Clears current chat state and populates with loaded messages

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
