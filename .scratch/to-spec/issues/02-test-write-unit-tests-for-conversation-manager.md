# 02-test: Write unit tests for ConversationManager

**What to build:**

Unit tests for the ConversationManager module covering save/load cycles, file discovery operations, and error cases (file not found, directory doesn't exist, invalid JSON files). Tests should verify both happy path and failure modes.

**Blocked by:** 02: Create ConversationManager module

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Test saveConversations creates file with correct JSON structure and metadata
- [ ] Acceptance criterion 2: Test loadConversation correctly parses saved files and returns conversation data
- [ ] Acceptance criterion 3: Test listConversations discovers all files in directory with correct metadata
- [ ] Acceptance criterion 4: Test error cases (file not found, invalid JSON, missing directory)

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
