# 12: Wire up Settings UI in App Component

**What to build:**

Integrate the Settings UI component into the main App.jsx. Add a "Settings" button that opens the settings panel, wire form values to sync with SettingsManager via IPC, and ensure settings are loaded on app startup.

**Blocked by:** 03: Implement Settings UI Component

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Settings button visible and clickable in UI
- [ ] Acceptance criterion 2: Clicking button opens settings panel/modal
- [ ] Acceptance criterion 3: Settings load current values from localStorage on open
- [ ] Acceptance criterion 4: Saving settings updates localStorage and persists across restarts

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
