# Test File Standardization

This document describes the standardized approach to test file locations in this repository.

## Current State

### Root Level Tests (`__tests__/`)

- **Location**: `__tests__/conversation-manager.test.js`
- **Module System**: ES modules (Vitest)
- **Status**: ✅ 30/30 tests passing
- **Pattern**: Used for modules that can be converted to ES modules

### Legacy Tests (`src/__tests__/`)

- **Location**: `src/__tests__/settings-manager.test.js`
- **Module System**: CommonJS with Vite bundling
- **Status**: ⚠️ 17/17 tests failing (localStorage limitation, not test issues)
- **Pattern**: Temporary location for modules that must use CommonJS

## Why Two Locations?

### ES Modules (`__tests__/`) - Preferred

**Advantages:**

- Direct file resolution without bundling
- Clear module boundaries
- Works seamlessly with modern tooling
- Simpler debugging (file paths are exact)

**Requirements:**

- Source must use `import`/`export` syntax
- No JSX imports in test files
- Can be placed at any depth relative to source

**Example Structure:**

```
__tests__/
  conversation-manager.test.js      ← ES module test
src/
  conversation-manager.js            ← ES module source (import/export)
```

### CommonJS (`src/__tests__/`) - Temporary

**Why it's needed:**

- Vite's Node environment has trouble resolving CommonJS `require()` calls
- When placed at root level, Vite can't find CommonJS modules with relative imports
- Until converted to ES modules, must stay in `src/__tests__/`

**Limitations:**

- Tests are harder to discover (nested in src/)
- Mixed module systems in same repo
- Not ideal for CI/CD simplicity

## Migration Guide

### Converting a Module to ES Modules

1. **Convert source file**:

   ```javascript
   // From CommonJS
   const fs = require('fs');
   module.exports = { ... };

   // To ES modules
   import fs from 'fs';
   export default { ... };
   ```

2. **Update test import path**:

   ```javascript
   // In __tests__/
   import Module from "../src/module.js"; // Correct for root-level tests

   // In src/__tests__/
   import Module from "../../src/module.js"; // For legacy location
   ```

3. **Move test file**:

   ```bash
   mv src/__tests__/module.test.js __tests__/module.test.js
   ```

4. **Verify tests pass**:
   ```bash
   npm test
   ```

### Checklist Before Migration

- [ ] Source file converted to ES modules (`import`/`export`)
- [ ] Test import path updated correctly
- [ ] No JSX in test file
- [ ] Tests still run without errors
- [ ] Update CODING_STANDARDS.md if needed

## Future Goals

1. **Short-term**: Migrate SettingsManager to ES modules and move test to `__tests__/`
2. **Medium-term**: Ensure all modules use consistent module system
3. **Long-term**: Single unified test location with pure ES modules

## Related Documentation

- [CODING_STANDARDS.md](./CODING_STANDARDS.md) - Test file location conventions
- [AUTOMATED_GUARDRAILS.md](./AUTOMATED_GUARDRAILS.md) - CI pipeline configuration
- [vitest.config.js](../vitest.config.js) - Vitest test inclusion patterns
