# Coding Standards

## Guardrails (Automated Enforcement)

This repository has three layers of automated enforcement:

### 1. Pre-commit Hooks (Local)

Runs automatically on `git commit`:

- **Linting**: `eslint` checks for code quality issues
- **Formatting**: `prettier --write` auto-fixes formatting violations

**Commands:**

```bash
npm run lint          # Run eslint manually
npm run format        # Run prettier manually
npm run check         # Run both lint + format check
```

### 2. CI Pipeline (GitHub Actions)

Runs on every push and pull request to `main` or `develop`:

- **Lint check**: Ensures code passes ESLint
- **Format check**: Verifies consistent formatting
- **Type check**: Validates build succeeds (`npm run build`)
- **Test suite**: Runs Vitest test suite

**Workflow:** `.github/workflows/ci.yml`

### 3. Post-commit Hook (Git)

Runs after successful commit to update git index:

- Automatically stages fixed files after prettier formatting

See `.husky/` and `.lintstagedrc.json` for configuration.

## Mechanical Rules (Automated Enforcement)

### Type Safety

- All TypeScript/JavaScript files must pass `npm run build`
- No `any` types without explicit JSDoc comments
- Interface contracts must be enforced at compile time

### Formatting

- Prettier configured with standard rules
- Run `prettier --write .` before committing (or use pre-commit hooks)
- CI will fail on formatting violations (`npm run format -- --check`)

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

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting (prettier, semicolons)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `test`: Adding/integrating tests
- `chore`: Changes to build process or auxiliary tools

**Scopes:**

- `ui`: User interface components
- `context`: Context management
- `conversation`: Conversation persistence
- `settings`: Settings management
- `llm`: LLM client integration
- `ipc`: Electron IPC handlers
- `main`: Main process code
- `renderer`: Renderer process code

**Examples:**

```
feat(ui): add message input component
fix(context): respect 65K token limit
docs(glossary): define "context window"
test(conversation): add unit tests for save/load
refactor(ipc): consolidate duplicate API call handlers
```

**Footer Rules:**

- Use `Closes #<issue-number>` or `Fixes #<issue-number>` for GitHub issues
- Use `BREAKING CHANGE:` for breaking changes (only in footer)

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
│   │   └── components/          # React components
│   └── __tests__/               # Unit tests for modules in src/ (deprecated, use root)
├── __tests__/                   # Root-level unit tests (preferred location)
├── .github/
│   ├── workflows/ci.yml         # CI pipeline
│   └── TICKET.md                # Issue template
├── wayfinder/                   # Wayfinder decisions
│   ├── wayfinder.md             # The map (current destination)
│   └── tickets/                 # Ticket issues (child issues)
├── .archived/                   # Archived planning docs
├── conversations/               # Conversation persistence directory (created by app)
├── package.json
└── README.md
```

## File Location Conventions

### Test Files

- **Preferred**: `__tests__/` (root level) - uses Vitest with ES module imports
- **Legacy**: `src/__tests__/` - only for modules that must use CommonJS exports
- All test files use Vitest and should be in Jest-style syntax (not JSX)

### Module Export Systems

Tests are placed based on the module export system:

**ES Modules (`__tests__/`)**:

- Source file uses `import`/`export`
- Test file uses `import` to source code
- Located in root `__tests__/` directory
- Example: `conversation-manager.js` + `conversation-manager.test.js`

**CommonJS (`src/__tests__/`)**:

- Source file uses `require`/`module.exports`
- Vite bundles CommonJS for Node environment
- Must stay in `src/__tests__/` due to resolution issues when moved to root
- Example: `settings-manager.js` + `settings-manager.test.js`

### Migration Path

To move a test from `src/__tests__/` to `__tests__/`:

1. Convert source file to ES modules (`import`/`export`)
2. Update import paths in test (e.g., `../../src/module.js` → `../src/module.js`)
3. Move test file to `__tests__/`
4. Ensure no JSX is imported in the test file

### Source Files

- Main process: `src/main/`
- Renderer process: `src/renderer/`
- Shared utilities: `src/` (root of src/)

## Small Step Rule

Before making changes:

1. Check `wayfinder.md` for current destination (or `AGENTS.md` navigation pointers)
2. Pick one wayfinder ticket OR create new focused question
3. Keep context window awareness in mind (65K token limit for 9B model)
4. Commit after each logical step
5. **Run automated checks**:
   - `npm run check` (lint + format check)
   - `npm test` (test suite)
   - Ensure no new warnings in ESLint output

### Guardrail Checklist

Before committing:

- [ ] Code passes `npm run lint`
- [ ] Formatting is correct (`npm run format -- --check`)
- [ ] Tests pass (`npm test`)
- [ ] No new ESLint warnings introduced
- [ ] Commit message follows Conventional Commits format
