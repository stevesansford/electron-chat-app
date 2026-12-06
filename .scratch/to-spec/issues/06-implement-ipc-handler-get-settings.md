# 06: Implement IPC Handler: get-settings

**What to build:**

IPC handler in the main process that responds to renderer requests for current app settings. Returns a settings object containing apiUrl, modelName, temperature, and maxTokens from the SettingsManager singleton.

**Blocked by:** 01: Create SettingsManager module

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: IPC handler registered in main process
- [ ] Acceptance criterion 2: Handler responds to `get-settings` IPC channel
- [ ] Acceptance criterion 3: Returns correct object shape `{ apiUrl, modelName, temperature, maxTokens }`
- [ ] Acceptance criterion 4: Gracefully handles errors (SettingsManager not initialized, etc.)

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
