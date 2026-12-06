## Question

How do we manage the 65K token context window effectively given our 9B model constraints?

### Decision Points

**1. Context retention strategy**: Which messages to keep vs. drop as conversation grows?

- Keep last N messages (e.g., 20 user/model pairs)
- Keep all messages under X tokens, then oldest first
- Summarize older conversations into system prompt
- Hybrid: keep important messages + rolling summary

**2. Context window budgeting**: How to split context across:

- System instructions
- Conversation history
- Current input
- Output allowance

**3. Cleanup operations**: When and how to compact?

- Auto-compact at threshold (e.g., 80% of 65K = 52K)
- Manual command for urgent cleanup
- Lazy eviction on each new message

**4. Persistent state storage**: Where to save/load chat history without bloating context?

### Constraints

- Max: 65,000 tokens per request
- Model: 9B parameters (smaller attention window effectively)
- Goal: Keep context "clean and tight" as you stated
- Current session at 41% - need immediate awareness

### Desired Behavior

- **Always aware**: Show remaining tokens before each call
- **Automatic cleanup**: Compact when near limit
- **Manual override**: Command to clear recent history instantly
- **Smart retention**: Keep conversation coherent, not just oldest-first

---

**This is a wayfinder:task ticket**. It requires manual setup work (implementing context management logic) before later decisions can be made about LLM integration.
