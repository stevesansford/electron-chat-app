# Glossary

## Context Window

The maximum number of tokens the model can process in a single request. Our model has a **65,000 token** limit.

## Token

A unit of text representation. Roughly:

- 1 token ≈ ¾ of a word
- English average: 75 words = 100 tokens

## 9B Model

The underlying language model we're connecting to. "9B" means approximately 9 billion parameters. This affects:

- Latency per response
- Capabilities and limitations
- Memory requirements

## Local LLM

The model running locally (not cloud). All data stays on your machine; no external API calls.

## Wayfinder Map

The `wayfinder.md` file that tracks decisions and the path forward for this effort. It's our "north star" for planning.

## Ticket

A wayfinder decision ticket—a numbered issue in GitHub (or local markdown) that resolves one specific question before moving to the next.

## Fog of War

Decisions we know are coming but can't yet specify precisely enough to create a ticket for. They live in `wayfinder.md` under "Not yet specified."

## Destination

What we're trying to find our way to—the ultimate goal of this effort, stated clearly at the top of the map.
