# 01: Create SettingsManager module

**What to build:**

A centralized settings management singleton that provides default values and localStorage persistence for API configuration (URL, model name, temperature, max tokens). This eliminates hardcoded config scattered across `src/main/index.js`, `src/renderer/App.jsx`, and `src/config.js`.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: SettingsManager singleton created in `src/settings-manager.js`
- [ ] Acceptance criterion 2: Provides `getSettings()` returning `{ apiUrl, modelName, temperature, maxTokens }` with sensible defaults
- [ ] Acceptance criterion 3: Provides `save(settings)` that persists to localStorage for survival across app restarts
- [ ] Acceptance criterion 4: Provides `getDefaults()` returning default configuration values
- [ ] Acceptance criterion 5: Unit tests written and passing

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
