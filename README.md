# agent-skills

One source of truth for AI agent skills across OpenClaw, Claude Code, Codex, and ARIA.

## Problem

Skills accumulate in agent-specific directories (`~/.openclaw/skills/`, `~/.claude/skills/`, `~/.codex/skills/`). They drift. They go stale. You end up with multiple versions of the same skill, none of them current.

## Solution

This repo is the canonical source. A manifest declares which skills go where. An installer symlinks them into place.

## Quick start

```bash
# Install all skills to all agents
bun run install.ts --target all

# Install for one agent
bun run install.ts --target openclaw

# Preview changes without doing anything
bun run install.ts --dry-run

# Copy instead of symlink (for containers, CI, etc.)
bun run install.ts --target all --copy
```

## Structure

```
agent-skills/
├── skills/           # Canonical, agent-agnostic skill definitions
│   ├── aria/
│   ├── weather/
│   ├── github/
│   └── ...
├── adapters/         # Thin agent-specific wrappers
│   ├── openclaw/
│   ├── claude-code/
│   └── codex/
├── manifest.json     # What gets installed where
├── install.ts        # Bun installer script
└── README.md
```

## Skills

Each skill folder contains:
- `SKILL.md` — Instructions and documentation (markdown + optional YAML frontmatter)
- `scripts/` — Executable scripts (bash, TypeScript, Python)
- `references/` — Supporting docs, examples, schemas

## Adapters

When an agent needs a different entry point or metadata format, put a thin wrapper in `adapters/<agent>/`. The installer merges these with the base skill during installation.

## Manifest

`manifest.json` declares which skills target which agents:

```json
{
  "skills": {
    "aria": { "targets": ["openclaw", "claude-code", "codex"], "core": true },
    "weather": { "targets": ["openclaw", "claude-code"], "core": true }
  },
  "agents": {
    "openclaw": { "path": "~/.openclaw/skills/" },
    "claude-code": { "path": "~/.claude/skills/" },
    "codex": { "path": "~/.codex/skills/" }
  }
}
```

- `core: true` — Sync to all listed targets
- `targets` — Which agents receive this skill
- `agents` — Where each agent expects its skills

## Cross-machine sync

It's a git repo. Push/pull handles sync. Run the installer after pulling on each machine.

## Blog post

Read the full writeup: [Organizing Agent Skills: One Source of Truth Across Every Agent](https://imjoshnewton.com/blog/organizing-agent-skills-one-source-of-truth)

## License

MIT
