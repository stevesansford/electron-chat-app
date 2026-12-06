# 10-test: Add integration test for load-conversation IPC

**What to build:**

Integration test covering success and error cases for the `load-conversation` IPC handler. Test that conversations are loaded correctly, current state is cleared, and appropriate errors are shown when file not found or invalid data.

**Blocked by:** 10: Implement IPC Handler: load-conversation

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Verify conversation loads from file with correct messages
- [ ] Acceptance criterion 2: Verify current chat state is cleared before loading
- [ ] Acceptance criterion 3: Test error case (file not found) shows appropriate message
- [ ] Acceptance criterion 4: Test error case (invalid JSON) handles gracefully

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
