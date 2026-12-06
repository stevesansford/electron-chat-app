# Automated Guardrails

This document describes the automated enforcement mechanisms for this repository. These guardrails ensure code quality, consistency, and reliability without requiring manual intervention.

## Overview

Three layers of automated enforcement protect code quality:

1. **Pre-commit hooks** (local) - Run on every `git commit`
2. **CI pipeline** (GitHub Actions) - Runs on every push/PR to main/develop
3. **Post-commit hook** (git) - Updates git index after successful commit

## Guardrail Layers

### 1. Pre-commit Hooks (Local Enforcement)

**Location:** `.husky/pre-commit`, `.lintstagedrc.json`

**What it does:**

- Runs `eslint` to check for code quality issues
- Runs `prettier --write` to auto-fix formatting violations
- Stages fixed files automatically

**When it runs:** Every time you run `git commit`

**Commands:**

```bash
npm run lint          # Run ESLint manually (for inspection)
npm run format        # Run Prettier manually (for inspection)
npm run check         # Run both lint + format check
```

**Configuration:**

- `.husky/pre-commit`: Entry point for pre-commit hook
- `.lintstagedrc.json`: Defines which files get staged after formatting

### 2. CI Pipeline (GitHub Actions)

**Location:** `.github/workflows/ci.yml`

**Triggers:**

- Push to `main` or `develop` branches
- Pull request to `main` or `develop` branches

**Checks:**

1. **Lint check** - Ensures code passes ESLint
2. **Format check** - Verifies consistent formatting
3. **Type check** - Validates build succeeds (`npm run build`)
4. **Test suite** - Runs Vitest test suite (`npm test`)

**Workflow stages:**

```yaml
checkout → install → lint → format-check → type-check → tests
```

**PR requirements:**

- All checks must pass for PR to be mergeable
- Failing checks prevent accidental quality regression

### 3. Post-commit Hook (Git Index Update)

**Location:** `.husky/post-commit`

**What it does:**
After a successful commit, runs formatting on staged files and updates the git index.

This ensures that when you amend commits or make additional changes, you're working with properly formatted code.

## Mechanical Rules (Enforced by Guardrails)

### Type Safety

- ✅ All files must pass `npm run build` (type checking)
- ❌ No `any` types without JSDoc comments (ESLint error)
- ✅ Interface contracts enforced at compile time

### Formatting

- ✅ Prettier auto-applies formatting on pre-commit
- ✅ CI fails on formatting violations (`npm run format -- --check`)
- ⚠️ Manual override: Run `npm run format` to apply changes

### Import Organization

- ✅ React imports first
- ✅ Third-party libraries second
- ✅ Relative imports last
- ❌ No wildcard imports (ESLint warning/error)

## Test Files

**Location convention:**

- **Preferred:** `__tests__/` (root level) - avoids Vite JSX parsing issues
- **Deprecated:** `src/__tests__/` - only used during migration

**Test exclusion from linting:**

```json
"ignorePatterns": ["__tests__/"]
```

Tests are excluded from ESLint because:

1. They may have different style requirements (async/await vs synchronous)
2. Test fixtures may intentionally violate mechanical rules
3. Focus linting on source code quality

## Warning vs Error Policy

### Errors (Block CI/Pre-commit)

- Type safety violations
- Formatting failures
- Critical code quality issues

### Warnings (Don't block, but should be fixed)

- Unused variables (`no-unused-vars`)
- Minor style inconsistencies

**Rationale:** Warnings don't block to allow incremental improvement, but they're logged and tracked.

## Manual Override Commands

When guardrails prevent desired changes:

```bash
# Bypass pre-commit hook (not recommended)
git commit --no-verify -m "message"

# Apply formatting manually
npm run format

# Fix lint issues manually
npm run lint --fix

# Check without fixing
npm run check
```

## Adding New Guardrails

To add new automated checks:

1. **ESLint rule:** Add to `.eslintrc.json` `rules` object
2. **Prettier rule:** Add to `prettier.config.js` or `.prettierrc`
3. **CI check:** Add job step in `.github/workflows/ci.yml`
4. **Documentation:** Update this file and `CODING_STANDARDS.md`

## Guardrail Checklist (Before Commit)

Use this checklist to ensure quality:

- [ ] Code passes `npm run lint` (0 errors)
- [ ] Formatting is correct (`npm run format -- --check`)
- [ ] Tests pass (`npm test`)
- [ ] No new ESLint warnings introduced
- [ ] Commit message follows Conventional Commits format
- [ ] PR description clearly states what changes were made

## Troubleshooting

### "ESLint configuration is invalid"

Run `npm install` to install missing dependencies.

### Pre-commit hook not running

Check `.gitignore` - `.husky/` should NOT be ignored.

### CI failing but local checks pass

Ensure you're on the correct branch and dependencies are installed (`npm ci`).

### Test files linting errors

Test files are excluded from ESLint. If you need to fix test code, edit directly and run `npm run format`.

## Related Documentation

- [CODING_STANDARDS.md](./CODING_STANDARDS.md) - Coding standards and conventions
- [.github/TICKET.md](./.github/TICKET.md) - Issue template
- [AGENTS.md](../AGENTS.md) - Agent navigation pointers
