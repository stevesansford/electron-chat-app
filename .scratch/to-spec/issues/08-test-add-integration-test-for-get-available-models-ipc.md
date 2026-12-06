# 08-test: Add integration test for get-available-models IPC

**What to build:**

Integration test verifying that the `get-available-models` IPC handler correctly fetches and returns model information from the LLM server. Test both success and failure cases (server unavailable, invalid response).

**Blocked by:** 08: Implement IPC Handler: get-available-models

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Verify IPC handler fetches models from LLM server
- [ ] Acceptance criterion 2: Verify returned list has correct model names/identifiers
- [ ] Acceptance criterion 3: Test caching behavior (subsequent calls return cached data)
- [ ] Acceptance criterion 4: Test error handling when server is unavailable

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
