# Contributing to SMicroDB

Thanks for your interest in contributing. This guide covers the architecture, conventions, and how to get started.

## Setup

```bash
git clone https://github.com/iceyxsm/SMicroDB.git
cd SMicroDB
pnpm install
pnpm dev
```

## Architecture

SMicroDB uses a layered modular architecture. Dependencies flow strictly downward:

```
ui (top layer - can import anything)
  |
canvas (imports core, engine)
  |
engine (imports core, utils)
  |
dialects (imports core only)
persistence (imports core only)
mcp (imports core, engine)
  |
core (imports nothing from src/)
utils (imports nothing from src/)
```

### Modules

| Module | Purpose |
|--------|---------|
| `src/core/` | Types, event bus, command pattern, validation |
| `src/engine/` | Schema store (SolidJS reactive state) |
| `src/dialects/` | Database-specific SQL generation and parsing |
| `src/canvas/` | Visual rendering — viewport, table nodes, relationship edges |
| `src/persistence/` | Storage adapters (IndexedDB, file I/O) |
| `src/mcp/` | MCP server for AI tool integration |
| `src/ui/` | SolidJS components — shell, toolbar, sidebar, modals |
| `src/i18n/` | Internationalization |
| `src/utils/` | Shared utilities |

### Module boundary rules

- `core` and `utils` are the foundation — they must not import from any other `src/` module
- `engine` can only import from `core` and `utils`
- `dialects` can only import from `core`
- `canvas` can import from `core` and `engine`
- `persistence` can only import from `core`
- `mcp` can import from `core` and `engine`
- `ui` is the top layer and can import from anything

Violating these boundaries will be caught during review.

## Adding a new database dialect

1. Create `src/dialects/yourdb/index.ts`
2. Implement the `DialectPlugin` interface from `@core/types`
3. Register it in the dialect registry
4. That's it — no changes to core code needed

## Code style

- No comments on self-explanatory code
- Comments only when the logic is non-obvious (explain WHY, not WHAT)
- No emojis in code
- TypeScript strict mode, no `any`
- Use path aliases (`@core`, `@engine`, etc.) for cross-module imports
- Use relative imports within the same module
- Biome handles formatting and linting — run `pnpm lint:fix` before committing

## Commands

```bash
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm typecheck    # TypeScript type checking
pnpm test         # Run tests
pnpm lint         # Check lint/format
pnpm lint:fix     # Auto-fix lint/format
```

## Pull requests

- One concern per PR
- Keep diffs minimal
- Run `pnpm build` and `pnpm lint` before submitting
- Describe what changed and why in the PR description
