# ADR 0002: LLM Integration Pattern

**Status**: Accepted  
**Date**: 2024-12-05  
**Author**: Initial setup for Electron Chat App  

## Context

We need to integrate with a local language model. Based on existing code in `src/main/index.js`, we're using **LM Studio** at `http://localhost:1234/v1/chat/completions`.

Key decisions needed:
1. Client type and API format
2. Streaming vs. batch responses
3. Error handling strategy
4. How to integrate with ContextManager

## Options Evaluated

### Option 1: Simple HTTP Batch (Selected) ✅

- Use LM Studio's existing HTTP client code as foundation
- Non-streaming: wait for full response before returning
- Manual context management via `ctx.addMessage()`
- Basic error handling (show error to user)

**Pros**:
- Simple, matches V1 philosophy
- Easy to understand and debug
- Can be extended later with streaming/retry logic

**Cons**:
- Higher perceived latency
- No real-time feedback during generation

### Option 2: Streaming Client

- Implement streaming token delivery
- Show "typing" indicator while model responds
- Lower latency for long responses

**Decision**: Defer to V2. Too complex for initial release.

### Option 3: Advanced Error Recovery

- Queue messages on failure
- Persist to disk
- Auto-reconnect logic
- Retry with exponential backoff

**Decision**: Defer to V2. Start with basic retry.

## Decision

We will implement **simple HTTP batch mode** for V1, following this pattern:

```javascript
const client = createLLMClientWithContext({
  url: 'http://localhost:1234/v1/chat/completions',
  contextManager: ctx, // Optional ContextManager integration
});

// Add new user messages to context
await ctx.addMessage({ role: 'user', content: message });

// Generate response using current context
const response = await client.generateWithContext([
  { role: 'user', content: message }
]);
```

**Key characteristics**:
- Non-streaming responses (simple batch mode)
- Manual context management (`ctx.addMessage()`)
- Basic error handling (throw errors, caller handles display)
- Configuration: temperature=0.7, max_tokens=512

## Implementation Details

### Client Interface

```javascript
const client = createLLMClient({ url });

// Core generate method
client.generate(messages) → Promise<model_message>

// Optional: get available models
client.getModels() → Promise<string[]>
```

### Context Integration Pattern

```javascript
const ctx = createContextManager(systemPrompt);

// Add messages to context one by one
await ctx.addMessage({ role: 'user', content: user_message });
const response = await client.generate([...ctx.getContextForCall().history]);
```

**Why manual?**: Explicit control matches our small-step philosophy. Callers know exactly when they're adding to context.

## Glossary Updates

- **Batch Mode**: Single HTTP request, complete response before return
- **Streaming**: Incremental token delivery during generation (V2 feature)
- **Context Integration**: Manual `ctx.addMessage()` calls (not automatic wrapping)

## See Also

- `src/llm-client.js` - Implementation
- `src/context-manager.js` - Context management
- `docs/glossary/LLM-INTEGRATION.md` - Terminology
