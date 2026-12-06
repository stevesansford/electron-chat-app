# 03-test: Add integration tests for Settings UI

**What to build:**

E2E integration tests for the Settings UI component covering form submission, localStorage persistence, and IPC communication. Tests should verify that settings saved in the panel are correctly persisted and can be retrieved.

**Blocked by:** 03: Implement Settings UI Component

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Test form loads with correct default values
- [ ] Acceptance criterion 2: Test changing each field and clicking "Save" persists to localStorage
- [ ] Acceptance criterion 3: Test saved settings can be retrieved via IPC handler
- [ ] Acceptance criterion 4: Test error cases (invalid inputs, IPC failures)

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
