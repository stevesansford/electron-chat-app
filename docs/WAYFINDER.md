# Getting Started with Wayfinder

## What is Wayfinder?

Wayfinder helps you navigate complex projects by breaking them into small, manageable decisions. It's like a map that shows:

- **Where we're going** (Destination)
- **What we've decided** (Decisions so far)
- **What comes next** (Not yet specified - the fog)

## Why Use It Here?

Given your 9B model with 65K token context window, you need:

- Small, tight steps to stay within context limits
- Clear decision boundaries before each step
- A way to track progress without losing scope

## How to Use It

### 1. Read the Map

Open [`wayfinder.md`](./wayfinder.md) and check:

- **Destination**: What are we building?
- **Not yet specified**: What's next? Pick a question
- **Decisions so far**: What have we resolved?

### 2. Pick One Ticket

From "Not yet specified", choose **one** question to tackle. Examples:

- "How the app should look and feel"
- "Which local LLM integration pattern works best"
- "What features for V1 vs later"

### 3. Work Through It

Tell me which ticket you want to tackle, and I'll help you:

1. Clarify the question (grilling + domain modeling)
2. Make a focused decision
3. Update the map accordingly

### 4. Gradual Progress

As we resolve tickets:

- Move from "Not yet specified" → "Decisions so far"
- New questions may surface and get ticketed
- Out-of-scope items go to "Out of scope"

## Labels for Tickets

When discussing specific areas, use these labels:

- `wayfinder:research` - Need facts from docs/APIs
- `wayfinder:prototype` - Need to explore UI/UX options
- `wayfinder:grilling` - Need your input/conversation
- `wayfinder:task` - Manual setup or data work needed

## Small Step Rule

**Critical**: Given your model constraints:

- Never batch >1 decision per session
- Keep context windows tight (<50K when possible)
- Commit after each logical step
- One ticket = one focused question

## Ready to Start?

Open [`wayfinder.md`](./wayfinder.md) and tell me which "Not yet specified" item you want to tackle first. Or, if you want to refine the destination or fog before we start, let's chat about that!

---

See also:

- [AGENTS.md](./AGENTS.md) - Overall agent conventions
- [docs/DOMAIN.md](./DOMAIN.md) - Architecture and patterns
- [docs/CODING_STANDARDS.md](./CODING_STANDARDS.md) - Coding standards and patterns
