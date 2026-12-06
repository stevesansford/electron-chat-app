# 08: Implement IPC Handler: get-available-models

**What to build:**

IPC handler that fetches available models from the LLM server (e.g., LM Studio) and caches them for reuse. Returns a list of model names/options that can be selected in the settings UI.

**Blocked by:** None (or optionally wait for LLM client integration to be complete)

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: IPC handler registered in main process
- [ ] Acceptance criterion 2: Handler responds to `get-available-models` IPC channel
- [ ] Acceptance criterion 3: Fetches models from LLM server API endpoint
- [ ] Acceptance criterion 4: Caches results to avoid repeated fetches

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
