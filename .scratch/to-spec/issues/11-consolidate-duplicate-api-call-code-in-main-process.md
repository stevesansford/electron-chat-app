# 11: Consolidate duplicate API call code in main process

**What to build:**

Remove hardcoded API configuration (URL, model name, temperature, max tokens) from `src/main/index.js` and `src/renderer/App.jsx`. Delegate all API calls through the centralized IPC handlers (get-settings for reading config). This is a "wide refactor" that comes after the new IPC handlers exist.

**Blocked by:** 06: Implement IPC Handler: get-settings AND 07: Implement IPC Handler: save-settings

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Remove hardcoded apiUrl from App.jsx state
- [ ] Acceptance criterion 2: Remove hardcoded model, temperature, maxTokens from API calls
- [ ] Acceptance criterion 3: Read configuration via `window.electronAPI.getSettings()` instead
- [ ] Acceptance criterion 4: Update all IPC call sites to use centralized handlers

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
