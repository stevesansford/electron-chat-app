# 04-test: Add integration tests for Conversation List

**What to build:**

Integration/E2E tests for the Conversation List sidebar component covering save/load/delete flows. Tests should verify that "Save Current" creates files, clicking files loads conversations, and delete actions work correctly.

**Blocked by:** 04: Implement Conversation List Sidebar Component

**Status:** ready-for-agent

- [ ] Acceptance criterion 1: Test "Save Current" button creates file in correct directory
- [ ] Acceptance criterion 2: Test saved file appears in list with correct metadata
- [ ] Acceptance criterion 3: Test clicking a loaded conversation populates chat interface
- [ ] Acceptance criterion 4: Test delete action removes file from filesystem
- [ ] Acceptance criterion 5: Test error cases (save fails, file not found on load)

## Parent (optional)

[to-spec.md](../to-spec.md) - Core Infrastructure & V1 Release
