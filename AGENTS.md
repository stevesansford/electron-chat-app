# AGENTS.md - Electron Chat App

## Navigation Pointers

- **Architecture**: [`docs/DOMAIN.md`](./docs/DOMAIN.md)
- **Coding Standards**: [`docs/CONVENTIONS.md`](./docs/CONVENTIONS.md)
- **Issue Format**: [`.github/TICKET.md`](./.github/TICKET.md)

## Issue Tracking

- GitHub Issues: https://github.com/stevesansford/electron-chat-app/issues
- Labels: `enhancement`, `bug`, `ready-for-agent`
- Triage state comments in issue body

## Commands

```bash
gh auth status  # verify before editing
gh issue view <N> --json=body,labels
gh issue comment <N> --body "<text>"
```

## Constraints

- Model: Qwen3.5 9B (65K context)
- Steps: 1-2 per session
- Tool calls: Batch when possible

## Archived Docs

Old wayfinder planning docs are in [.archived/](./.archived/)
