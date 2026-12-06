# 07-test: Add integration test for save-settings IPC

**What to build:**

Integration test covering both success and error cases for the `save-settings` IPC handler. Test that settings persist correctly, localStorage updates, and appropriate errors are handled gracefully.

**Blocked by:** 07: Implement IPC Handler: save-settings

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Verify IPC handler accepts valid settings and persists them
- [ ] Acceptance criterion 2: Verify localStorage contains saved settings after success
- [ ] Acceptance criterion 3: Test with invalid values (temperature < 0 or > 1, empty URLs)
- [ ] Acceptance criterion 4: Test error handling and user-friendly error messages

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
