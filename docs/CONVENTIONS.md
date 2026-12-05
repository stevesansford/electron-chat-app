# Development Conventions

## Step Size (Critical for 9B model)

- **Max decision steps**: 2-3 per wayfinder ticket
- **Context budget**: Keep agent context <50K tokens when possible
- **One thing at a time**: Don't batch unrelated changes

## Wayfinder Ticket Pattern

```markdown
## Question

<Single, focused question to resolve>

### Notes

- Model: 9B with 65K context
- Decision limit: 1 per session
- Keep steps tight
```

## Commit Message Format

```
feat(ui): add message input component
fix(context): respect 65K token limit
docs(glossary): define "context window"
```

## File Organization

```
electron-chat-app/
├── docs/              # Domain documentation
│   ├── DOMAIN.md      # Architecture and patterns
│   ├── CONVENTIONS.md # Coding standards
│   └── glossary/      # Term definitions
├── src/
│   ├── main/          # Electron main process
│   └── renderer/      # React UI code
├── wayfinder/         # Wayfinder decisions
│   └── wayfinder.md   # The map (this effort)
├── wayfinder/         # Ticket issues (child issues)
├── package.json
└── README.md
```

## Small Step Rule

Before making changes:
1. Check `wayfinder.md` for current destination
2. Pick one wayfinder ticket OR create new focused question
3. Keep context window awareness in mind
4. Commit after each logical step