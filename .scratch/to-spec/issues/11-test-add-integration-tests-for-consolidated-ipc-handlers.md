# 11-test: Add integration tests for consolidated IPC handlers

**What to build:**

E2E integration tests through the newly centralized IPC handlers, verifying that API calls go through the proper channel and configuration is read correctly. Tests should cover successful API calls with various settings configurations.

**Blocked by:** 11: Consolidate duplicate API call code in main process

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Test API call uses settings from get-settings IPC
- [ ] Acceptance criterion 2: Test different temperature/maxTokens values affect API call
- [ ] Acceptance criterion 3: Test model selection from dropdown works correctly
- [ ] Acceptance criterion 4: Test error handling when settings change mid-conversation

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
