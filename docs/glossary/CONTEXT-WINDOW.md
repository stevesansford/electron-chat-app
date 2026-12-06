# Context Window Glossary

## Tokens

A unit of text representation. For English, roughly:

- 1 token ≈ ¾ word
- Average sentence (~20 words) ≈ 25 tokens

## Context Window

The maximum number of tokens our model can process in a single request. **65,000 tokens** maximum.

## Token Budget

How much context we're using: `used_tokens / max_tokens * 100`

Target: Keep under **80%** (≈52,000 tokens) before compacting.

## Context Management Strategies

### Rolling Window

Keep only the last N messages:

- Store up to 20 recent message pairs
- Oldest-first eviction when limit reached

### Token-Aware Buffer

Track actual token count, not just message count:

- Allow messages until `used_tokens + new_tokens < max * 0.8`
- More precise but requires counting

### Summary Compression

Convert older conversations into system prompt instructions:

```javascript
// Pseudocode
const summary = summarizeMessages(oldMessages);
systemPrompt += `Conversation summary: ${summary}`;
```

## Cleanup Operations

### Auto-Compact (Recommended)

Trigger automatically when token usage > 80%:

1. Identify messages to evict (oldest first)
2. Optionally create rolling summary of evicted content
3. Update system prompt with summary if useful
4. Proceed with request using remaining budget

### Manual Clear

Emergency cleanup for urgent context reset:

```javascript
// User command or UI button
clearRecentMessages(count?: number); // e.g., clear last 10 messages
clearEntireHistory(); // Start fresh (loses conversation)
```

## Context Structure

Every request should have:

```
┌─────────────────────────────────────┐
│ System Instructions    ~500 tokens │
├─────────────────────────────────────┤
│ Message History (variable)         │
│ - Keep coherent, oldest-first drop │
├─────────────────────────────────────┤
│ Current Input          ~100 tokens │
├─────────────────────────────────────┤
│ Reserved for Output        ~2K     │
└─────────────────────────────────────┘
Total: ≤ 65,000 tokens
```

## Implementation Priority (Critical Path)

**Phase 1 - Immediate (this ticket)**:

- Token counting utility function
- Context management class with:
  - `addMessage(message)` - add and auto-evict if needed
  - `getRemainingBudget()` - tokens left before cleanup
  - `compact(auto=true)` - evict messages, optionally summarize
  - `manualClear(count=undefined)` - emergency clear

**Phase 2 - Next**:

- UI indicator showing token usage
- Manual clear commands
- Automatic compacting at threshold
