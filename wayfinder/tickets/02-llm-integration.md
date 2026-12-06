## Question

How do we integrate with the local LLM (LM Studio at localhost:1234)?

### Decision Points

**1. Client type**: HTTP vs gRPC vs direct socket connection

- HTTP API matches LM Studio's existing endpoint format

**2. Streaming support**: Batch mode vs streaming responses

- V1: Simple batch mode, wait for full response
- Can add streaming later in V2

**3. Error handling**: How deep?

- Basic: Show error message, let user retry
- Moderate: Retry logic with exponential backoff
- Advanced: Queue messages, persist to disk

**4. Context integration**: How does this work with ContextManager?

- Manual calls: Caller explicitly adds messages via `ctx.addMessage()`
- Matches small-step philosophy and explicit control

### Chosen Approach (Batch Mode, Basic Error Handling)

```javascript
const client = createLLMClientWithContext({
  url: "http://localhost:1234/v1/chat/completions",
  contextManager: ctx,
});

await ctx.addMessage({ role: "user", content: message });
const response = await client.generate([ctx.getContextForCall().history]);
```

### Configuration

- Temperature: 0.7
- Max tokens: 512 per response
- Model name: configurable (currently "9B parameter model")

---

**Status**: Resolved and implemented in [src/llm-client.js](./src/llm-client.js)
