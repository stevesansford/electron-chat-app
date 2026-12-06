# Agents Configuration

## Issue tracker

This repo uses GitHub for issue tracking. Issues should be created in the main repository and referenced via PR links or issue numbers in code comments.

## Wayfinding with Matt Pocock skills

This project uses the [Wayfinder](https://github.com/matt-pocock/wayfinder) skill for structured planning and decision-making. The approach:

- **Small steps**: Given the 9B model with 65K token context, we'll make tight, incremental progress
- **Decision tickets**: Complex problems are broken into numbered decision issues
- **Local markdown tracker**: Since we're not pushing to GitHub yet, decisions live in a local `wayfinder/` directory
- **Context-aware**: Each step respects the model's context window limits

### The Map (wayfinder.md)

A single `wayfinder.md` file at repo root serves as the map. It's already created and tracks:

- **Destination**: Building a simple local AI chat assistant
- **Not yet specified**: Questions we can't ticket yet (fog of war)
- **Decisions so far**: Empty until we make decisions
- **Out of scope**: Work ruled beyond this destination

### Ticket Labels

Add `wayfinder:` labels to tickets:

- `wayfinder:research` - AFK fact-finding (docs, APIs)
- `wayfinder:prototype` - HITL "how should it look/behaviour"
- `wayfinder:grilling` - HITL conversation with user
- `wayfinder:task` - Manual work before decisions can be made

### Working Workflow (Small Steps)

1. **Pick one ticket**: Start with "Not yet specified", pick a question
2. **Grilling first**: Call the wayfinder skill twice—"grilling" and "domain-modeling"—to clarify scope
3. **One decision per session**: Never resolve >1 ticket at once
4. **Small steps given 65K context**: Keep agent context lean
5. **Claim then work**: Assign to yourself before starting

### Ready?

Your wayfinder setup is complete:

- ✅ `wayfinder.md` created with destination and fog
- ✅ Docs scaffolded (DOMAIN.md, CONVENTIONS.md, glossary)
- ✅ AGENTS.md updated with wayfinder conventions
- ✅ Small step pattern established for 9B model constraints

**Next**: Tell me which area you want to tackle first from "Not yet specified", or help me refine what should come first.

## Triaging labels

When reviewing issues, use these triage labels to categorize work:

| Label              | Meaning                                     |
| ------------------ | ------------------------------------------- |
| `bug`              | Something is broken and needs fixing        |
| `enhancement`      | Feature request or improvement suggestion   |
| `documentation`    | Needs docs updated/added                    |
| `good first issue` | Suitable for newcomers                      |
| `help wanted`      | Needs attention, contributors welcome       |
| `discussion`       | Needs more discussion before implementation |
| `wontfix`          | Will not be addressed                       |
| `duplicate`        | Points to existing issue                    |

Apply labels thoughtfully when reviewing issues. Don't hesitate to add additional context labels as needed.

## Domain docs layout

Domain-specific knowledge should live in a `docs/` directory at the repo root with this structure:

```
docs/
├── DOMAIN.md              # Overview of each major domain
├── CONVENTIONS.md         # Coding standards and patterns
├── ARCHITECTURE.md        # High-level system design
└── glossary/              # Term definitions (optional)
    └── GLOSSARY.md
```

Each `DOMAIN.md` file should cover:

- Domain purpose and boundaries
- Key entities and relationships
- Common patterns and anti-patterns
- Integration points with other domains

Keep domain docs concise—focus on "what" and "why" rather than implementation details. Implementation belongs in code comments and inline documentation.

## Agent skills

Agents working on this repo should be familiar with these capabilities:

- **Codebase navigation**: Understanding the project structure, dependencies, and entry points
- **Issue triage**: Categorizing issues using the labels above
- **Domain modeling**: Building and maintaining the domain model via `docs/` files
- **Documentation**: Creating and updating docs in the appropriate locations
- **Testing**: Writing tests aligned with existing patterns
- **Refactoring**: Making changes while preserving behavior
