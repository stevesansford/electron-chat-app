# 06-test: Add integration test for get-settings IPC

**What to build:**

Integration test verifying that the `get-settings` IPC handler returns the correct object shape and values. Test through the Electron IPC channel (not directly calling SettingsManager) to verify end-to-end flow.

**Blocked by:** 06: Implement IPC Handler: get-settings

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Verify IPC handler responds to `get-settings` request
- [ ] Acceptance criterion 2: Verify returned object has correct shape and types
- [ ] Acceptance criterion 3: Test with various settings states (defaults, custom values)
- [ ] Acceptance criterion 4: Test error handling for failures

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
