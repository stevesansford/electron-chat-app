# 01-test: Write unit tests for SettingsManager

**What to build:**

Unit tests for the SettingsManager module covering all its core functions: retrieving current settings, saving new settings, getting defaults, and handling error cases (invalid values, storage failures, etc.). Tests should verify both happy path and failure modes.

**Blocked by:** 01: Create SettingsManager module

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Test getSettings() returns correct object shape with defaults for missing values
- [ ] Acceptance criterion 2: Test save(settings) correctly persists to localStorage and updates memory
- [ ] Acceptance criterion 3: Test getDefaults() returns consistent default values
- [ ] Acceptance criterion 4: Test error cases (invalid temperature range, missing required fields)

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
