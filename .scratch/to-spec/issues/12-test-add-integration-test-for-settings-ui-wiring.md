# 12-test: Add integration test for Settings UI wiring

**What to build:**

Integration tests verifying the settings button opens the panel, values load correctly, and saving persists. Test both opening/closing flows and that saved settings are respected on subsequent app launches.

**Blocked by:** 12: Wire up Settings UI in App Component

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Test button click opens settings panel
- [ ] Acceptance criterion 2: Test panel closes when clicking outside or pressing escape
- [ ] Acceptance criterion 3: Test saved settings are loaded on app restart (or simulated)
- [ ] Acceptance criterion 4: Test save button persists settings correctly

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
