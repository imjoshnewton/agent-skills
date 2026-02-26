---
name: obsidian-knowledge
description: Search, retrieve, and manage notes in an Obsidian vault using FTS5 + optional embeddings.
---

# Obsidian Knowledge

Combined Obsidian workflow skill using obsidian-cli for safe vault operations (search, create, move/rename with link updates) and a SQLite RAG index (FTS5 + optional embeddings) for semantic search and context-pack generation.

## Usage

```bash
# Search
bun run search "your query" --limit 10

# Context pack for an agent prompt
bun run context "your question" --max-notes 8
```
