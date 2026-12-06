# Electron Chat App - Domain Overview

## Purpose and Boundaries

A simple local-first AI chat application that runs offline, connecting to a local LLM instance. Built with Electron for desktop experience and Vite for fast development.

## Key Entities

- **ChatSession**: Individual conversation with context management
- **Message**: Single chat message (user or model response)
- **ContextWindow**: Managed 65K token buffer for the model
- **ModelClient**: Abstraction for connecting to local LLM

## Constraints

- **Context window**: 65K tokens maximum
- **Model size**: 9B parameters (implies specific latency/capability tradeoffs)
- **Local-only**: No cloud dependencies; all data stays local

## Common Patterns

### Context Management

```javascript
// Keep context lean
const messages = [
  systemPrompt,
  ...recentMessages.slice(-20), // Don't exceed window
  userMessage,
];
```

### Error Handling

```javascript
try {
  await modelClient.generate(prompt);
} catch (error) {
  handleModelError(error, context);
}
```

## Integration Points

- **Local LLM**: HTTP/gRPC connection to running model server
- **File System**: Save/load chats and context
- **Electron IPC**: Desktop app events
