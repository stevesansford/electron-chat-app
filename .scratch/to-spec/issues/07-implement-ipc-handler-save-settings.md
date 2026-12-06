# 07: Implement IPC Handler: save-settings

**What to build:**

IPC handler in the main process that persists user-provided settings to both localStorage (for app restart survival) and the SettingsManager singleton. Handles graceful error cases like invalid values or storage failures with user-friendly messages.

**Blocked by:** 01: Create SettingsManager module

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: IPC handler registered in main process
- [ ] Acceptance criterion 2: Handler responds to `save-settings` IPC channel
- [ ] Acceptance criterion 3: Persists settings to localStorage successfully
- [ ] Acceptance criterion 4: Gracefully handles errors (invalid values, storage failures)

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
