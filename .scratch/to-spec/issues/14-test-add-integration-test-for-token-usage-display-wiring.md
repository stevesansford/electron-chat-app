# 14-test: Add integration test for Token Usage Display wiring

**What to build:**

Integration tests verifying that token usage display shows correct percentages, updates as messages are added, and compaction button appears at the right threshold. Test with simulated ContextManager state changes.

**Blocked by:** 14: Wire up Token Usage Display in App Component

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Test display shows 0% for empty conversation
- [ ] Acceptance criterion 2: Test percentage updates as messages are added
- [ ] Acceptance criterion 3: Test compaction button appears at 80% threshold
- [ ] Acceptance criterion 4: Test compaction reduces usage correctly

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
