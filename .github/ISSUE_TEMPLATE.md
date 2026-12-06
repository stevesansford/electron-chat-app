# Issue Tracker - Electron Chat App

## Workflow

This repo uses GitHub Issues for all tracking. See [AGENTS.md](../../AGENTS.md) for agent navigation pointers.

### Labels

| Label             | Meaning                            |
| ----------------- | ---------------------------------- |
| `enhancement`     | New feature or request             |
| `bug`             | Something isn't working            |
| `ready-for-agent` | Ready for AFK agent implementation |
| `status:blocker`  | Blocks V1 release                  |
| `area:core`       | Core infrastructure                |

### Creating an Issue

For new features or bugs, create in `.github/ISSUES/` with format:

```
YYNN-TITLE.md
```

Example: `.github/ISSUES/2403-Save-Load-Conversations.md`

See [.github/TICKET.md](./.github/TICKET.md) for template.

## Notes

- One issue per decision (Wayfinder methodology)
- See [AGENTS.md](../../AGENTS.md) for agent workflow
- Terminology: [docs/glossary/](./docs/glossary/)
- ADRs: [docs/adr/](./docs/adr/)
