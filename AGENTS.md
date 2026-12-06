# AGENTS.md - Electron Chat App

## Navigation Pointers

- **Architecture**: [`docs/DOMAIN.md`](./docs/DOMAIN.md)
- **Core Infrastructure Spec**: [`.archived/to-spec.md`](./.archived/to-spec.md)
- **Coding Standards**: [`docs/CODING_STANDARDS.md`](./docs/CODING_STANDARDS.md)
- **Issue Format**: [`.github/TICKET.md`](./.github/TICKET.md)
- **Current State**:
  - ✅ Issue #4: ConversationManager implemented and tested (30/30 tests passing) - COMPLETED
  - ❌ Issue #2 & #3: SettingsManager needs localStorage emulation fix (17/17 tests failing due to Node.js localStorage limitation) - BLOCKED
- **Blocking Dependencies**:
  - Issue #6 ([03] Implement Settings UI Component) must be completed before issue #7

## Issue Tracking

- GitHub Issues: https://github.com/stevesansford/electron-chat-app/issues
- Labels: `enhancement`, `bug`, `ready-for-agent`
- Triage state comments in issue body

## Commands

```bash
gh auth status  # verify before editing
gh issue view <N> --json=body,labels
gh issue comment <N> --body "<text>"
gh issue edit <N> --add-blocked-by <M>  # add blocked-by relationship (e.g., edit 5 --add-blocked-by 4)
gh issue edit <N> --add-blocker <M>     # add blocking relationship
```

**Note:** Do not use `--state closed` flag - the GitHub CLI `issue edit` command does not support closing issues. To close an issue, use the GitHub UI directly after adding triage comments via CLI. The available `gh issue edit` flags are: `--add-assignee`, `--add-label`, `--remove-label`, `--add-blocked-by`, `--add-blocking`, `--add-sub-issue`, `--title`, `--body`, `--milestone`.

- Model: Qwen3.5 9B (65K context)
- Steps: 1-2 per session
- Tool calls: Batch when possible

## Archived Docs

Old wayfinder planning docs are in [.archived/](./.archived/)
