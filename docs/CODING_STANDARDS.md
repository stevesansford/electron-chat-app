# Coding Standards

## Mechanical Rules (Automated Enforcement)

### Type Safety
- All TypeScript files must pass `npm run build`
- No `any` types without explicit JSDoc comments
- Interface contracts must be enforced at compile time

### Formatting
- Prettier configured with standard rules
- Run `prettier --write .` before committing
- CI will fail on formatting violations

### Import Organization
- React imports first
- Third-party libraries second
- Relative imports last
- No wildcard imports

## Review Rules (Enforced by Agent)

The reviewer agent must verify:
1. All mechanical rules pass automated checks
2. Code follows pattern consistency with existing files
3. New files match repository structure
4. Tests cover new functionality

### What Makes a "Mechanical Rule"
- Fixed syntactic patterns (indentation, naming)
- Banned APIs or deprecated methods
- Import shape requirements  
- File-location rules
- Type signature conventions

## Step Size (Critical for 9B model)

- **Max decision steps**: 2-3 per wayfinder ticket
- **Context budget**: Keep agent context <50K tokens when possible
- **One thing at a time**: Don't batch unrelated changes

## Wayfinder Ticket Pattern

### Question

```markdown
## Question

<Single, focused question to resolve>

### Notes

- Model: 9B with 65K context
- Decision limit: 1 per session
- Keep steps tight
```

### Commit Message Format

```
feat(ui): add message input component
fix(context): respect 65K token limit
docs(glossary): define "context window"
```

### File Organization

The repository structure should be:

```
electron-chat-app/
├── docs/                        # Domain documentation
│   ├── DOMAIN.md                # Architecture and patterns
│   ├── CODING_STANDARDS.md      # Coding standards (this file)
│   └── glossary/                # Term definitions
├── src/
│   ├── main/                    # Electron main process
│   ├── renderer/                # React UI code
│   └── __tests__/               # Unit tests
├── .github/
│   ├── workflows/ci.yml         # CI pipeline
│   └── TICKET.md                # Issue template
├── wayfinder/                   # Wayfinder decisions
│   ├── wayfinder.md             # The map (current destination)
│   └── tickets/                 # Ticket issues (child issues)
├── .archived/                   # Archived planning docs
├── package.json
└── README.md
```

## Small Step Rule

Before making changes:
1. Check `wayfinder.md` for current destination
2. Pick one wayfinder ticket OR create new focused question
3. Keep context window awareness in mind
4. Commit after each logical step