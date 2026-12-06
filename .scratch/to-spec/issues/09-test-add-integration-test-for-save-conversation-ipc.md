# 09-test: Add integration test for save-conversation IPC

**What to build:**

Integration test covering success and error cases for the `save-conversation` IPC handler. Test that conversations are saved with correct metadata, file paths returned, and errors handled gracefully.

**Blocked by:** 09: Implement IPC Handler: save-conversation

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Verify conversation is saved with correct JSON structure
- [ ] Acceptance criterion 2: Verify metadata includes timestamp and message count
- [ ] Acceptance criterion 3: Test error cases (empty conversation, save fails)
- [ ] Acceptance criterion 4: Test that returned path points to actual saved file

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
