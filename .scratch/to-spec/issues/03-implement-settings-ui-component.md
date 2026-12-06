# 03: Implement Settings UI Component

**What to build:**

A React settings panel component with configurable fields for API URL, model selector dropdown, temperature slider (0-1), and max tokens input. The component saves settings to localStorage and integrates with the SettingsManager via IPC.

**Blocked by:** 01: Create SettingsManager module

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Component created in `src/renderer/components/Settings.jsx`
- [ ] Acceptance criterion 2: API URL text input (default: localhost:1234/v1/chat/completions)
- [ ] Acceptance criterion 3: Model name dropdown selector with available models option
- [ ] Acceptance criterion 4: Temperature slider (0.0-1.0, default 0.7)
- [ ] Acceptance criterion 5: Max tokens field/number input (default 512)
- [ ] Acceptance criterion 6: "Save" button that persists settings via IPC handler

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
