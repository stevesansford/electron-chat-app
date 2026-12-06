# Electron Chat App

A simple, local-first AI chat assistant built with Electron and Vite.

## Quick Start

### Prerequisites

- Node.js 18+
- A running local LLM instance (model server)
- Git

### Install

```bash
npm install
```

### Run

```bash
npm run dev    # Development mode
npm start      # Production build
```

## Architecture Overview

This app connects to a local language model and provides a chat interface for:

- Conversing with the model
- Managing conversation context (65K token window)
- Saving/loading chats to disk

See [`docs/DOMAIN.md`](./docs/DOMAIN.md) for detailed architecture.

## Wayfinding

This project uses **Wayfinder** for structured planning. Read [`wayfinder.md`](./wayfinder.md) to see:

- Where we are (Decisions so far)
- What's next (Not yet specified - the fog)
- The destination (top of the file)

### Working with Wayfinder

```bash
# Chart a new map or work through existing ones
# See AGENTS.md for detailed workflow
```

## Tech Stack

- **Electron**: Desktop application framework
- **Vite**: Build tool and dev server
- **React**: UI components
- **Local LLM**: Your choice (Ollama, LM Studio, etc.)

## Constraints

- **Model**: 9B parameters (~5-10ms per token latency)
- **Context**: 65K token window maximum
- **Local-only**: No cloud dependencies

---

[AGENTS.md](./AGENTS.md) | [wayfinder.md](./wayfinder.md) | [docs/DOMAIN.md](./docs/DOMAIN.md)
