# ADR 0001: Context Management Strategy

**Status**: Proposed  
**Date**: 2024-12-05  
**Author**: Initial setup for Electron Chat App

## Context

Our local LLM has a 65,000 token context window. As conversations grow, we must manage this carefully to:

1. Stay within the 65K limit
2. Keep context "clean and tight" (user requirement)
3. Maintain conversation coherence
4. Provide automatic and manual cleanup options

Current session is already at 41% of context window - immediate action needed.

## Decision

We will implement a **rolling window with optional summarization** strategy:

### Core Strategy: Token-Aware Rolling Window

- Track actual token count, not just message count
- Compact automatically when reaching 80% threshold (52K tokens)
- Remove oldest messages first (oldest-first eviction)
- Keep at least 2 message pairs to maintain coherence

### Cleanup Operations

**1. Auto-compact (recommended)**

Triggered automatically before each new message if we're near the limit:

```javascript
// When adding a message that would exceed threshold
if (projectedTokens > thresholdTokens) {
  await contextManager.compact((autoSummarize = true));
}
```

**2. Manual clear (emergency)**

User-initiated cleanup for urgent situations:

```javascript
// Clear last N messages
contextManager.manualClear((count = 10)); // e.g., "clear last 10 messages"

// Or emergency reset
contextManager.clearAll(); // Start fresh
```

### Context Structure

Every request follows this pattern:

```
┌─────────────────────────┐ ~500-2000 tokens
│ System Instructions     │ (includes summary if compacted)
├─────────────────────────┤
│ Message History         │ variable, oldest-first eviction
│ - Last 20 pairs max     │
├─────────────────────────┤
│ Current Input           │ ~100 tokens
├─────────────────────────┤
│ Reserved for Output     │ ~2000 tokens
└─────────────────────────┘
Total: ≤65,000 tokens
```

### Implementation Plan

**Phase 1 - Immediate (Current Ticket)**

- [x] ContextManager class with:
  - Token counting (with fallback estimation)
  - `addMessage()` with auto-eviction
  - `compact()` with optional summarization
  - `manualClear()` for emergency cleanup
  - State reporting for UI

**Phase 2 - Next Iteration**

- Integration token counter in API calls
- UI indicator showing token usage
- Manual clear commands (UI buttons or hotkeys)
- Better summarization (call actual model)

## Consequences

### Benefits

- ✅ Automatic awareness of remaining context
- ✅ Prevents OOM errors from exceeding 65K limit
- ✅ User can manually clean up when needed
- ✅ Maintains conversation coherence with minimum pairs

### Trade-offs

- ⚠️ Summary approximation (current) uses basic pattern matching
  - Production: Use actual model for better summaries
- ⚠️ Token estimation may be inaccurate initially
  - Mitigation: Add calibration function based on actual counts
- ⚠️ Removing oldest-first may lose important context
  - Mitigation: Consider "importance tagging" in future (Phase 3)

### Future Considerations

**Phase 3 Enhancements**:

1. **Message importance tagging**: Mark system messages as never-evictable
2. **Semantic eviction**: Use embeddings to find least-important messages (if compute allows)
3. **Context history persistence**: Save full history to disk without bloating in-memory context

## Glossary Updates

- **Token Budget**: `used_tokens / max_tokens * 100` - track usage percentage
- **Auto-Compact**: Automatic cleanup at threshold, with optional summarization
- **Manual Clear**: User-initiated emergency cleanup operation
- **Context Structure**: The organized breakdown of context window components

## See Also

- `/docs/glossary/CONTEXT-WINDOW.md` - Detailed terminology
- `src/context-manager.js` - Implementation
